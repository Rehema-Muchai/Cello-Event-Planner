const { onObjectFinalized } = require("firebase-functions/v2/storage");
const { SpeechClient } = require("@google-cloud/speech");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const admin = require("firebase-admin");

// Initialize Admin SDK to write to Firestore securely
admin.initializeApp();
const db = admin.firestore();

const speechClient = new SpeechClient();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.processMeetingAudio = onObjectFinalized(
  {
    memory: "1GiB",
    timeoutSeconds: 120,
  },
  async (event) => {
    const filePath = event.data.name;
    const bucket = event.data.bucket;

    // 1. Only process files in the meetings/{eventId}/ folder
    const match = filePath.match(/^meetings\/([^/]+)\/.*\.(webm|m4a|mp4)$/);
    if (!match) {
      console.log("Skipping unrelated file:", filePath);
      return null;
    }

    const eventId = match[1];
    console.log(`🎙️ Processing audio for event: ${eventId}`);

    try {
      // 2. Transcribe with Google Speech-to-Text
      const gcsUri = `gs://${bucket}/${filePath}`;
      
      const [response] = await speechClient.recognize({
        audio: { uri: gcsUri },
        config: {
          encoding: "WEBM_OPUS", // Standard browser recording format
          languageCode: "en-US",
        },
      });

      if (!response.results || response.results.length === 0) {
        console.log("No speech detected in audio.");
        return null;
      }

      const transcript = response.results
        .map((r) => r.alternatives[0].transcript)
        .join("\n");

      console.log("✅ Transcript generated:", transcript.substring(0, 100) + "...");

      // 3. Save raw transcript to Firestore
      await db.collection("events").doc(eventId).collection("transcripts").add({
        raw_text: transcript,
        date_recorded: admin.firestore.FieldValue.serverTimestamp(),
        audio_path: filePath,
      });

      // 4. Extract Tasks using Gemini
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `
        You are an AI assistant that extracts tasks from meeting transcripts.
        Extract actionable tasks from the transcript.
        Return ONLY a valid JSON array of objects.
        Each object must have exactly two keys: "title" (string) and "assignee" (string).
        If no assignee is mentioned, use "Unassigned".
        If no tasks are found, return an empty array [].
        Do NOT include markdown formatting like \`\`\`json. Just the raw JSON array.

        Transcript:
        """
        ${transcript}
        """
      `;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      
      // Clean up potential markdown formatting if Gemini still adds it
      const jsonString = responseText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      
      let tasks = [];
      try {
        tasks = JSON.parse(jsonString);
      } catch (e) {
        console.error("Failed to parse Gemini JSON:", responseText);
        return null;
      }

      // 5. Save extracted Tasks to the Kanban board
      const tasksCol = db.collection("events").doc(eventId).collection("tasks");
      const batch = db.batch();
      
      for (const task of tasks) {
        if (task && task.title) {
          const newDoc = tasksCol.doc();
          batch.set(newDoc, {
            taskId: newDoc.id,
            title: task.title,
            assignee: task.assignee || "Unassigned",
            status: "To-Do",
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            ai_generated: true,
          });
        }
      }
      
      await batch.commit();
      console.log(`🎉 Successfully saved ${tasks.length} AI-generated tasks!`);

    } catch (error) {
      console.error("❌ Error processing meeting audio:", error);
    }
  }
);