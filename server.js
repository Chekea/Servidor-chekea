import express from "express";
import cors from "cors";
import {
  writeData,
  readData,
  updateData,
  deleteData,
  readDataWithLimit,
  readDataSearch,
  readDataWithFiltering,
  readDataPrecio,
  writeDataFavoritos,
  subirCompra,
  readDataPutnt,
} from "./firebase/firebaseLogics.js";
import { initializeFirebase } from "./firebaseAdmin.js";
import { analizar } from "./firebase/ayuda.js";
import { get, push, ref, remove, update } from "firebase/database";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

// Set up middleware
app.use(
  cors({
    origin: "http://localhost:3001",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

// Initialize Firebase and set up routes
(async () => {
  try {
    const { database, storage, auth, message } = await initializeFirebase();
    console.log("Firebase services initialized successfully.");

    // Define routes after Firebase is initialized
    app.post("/Comprar", async (req, res) => {
      const { path, data, val, img, path1 } = req.body;
      console.log(`Writing data to path: ${path}`);
      try {
        const result = await subirCompra(
          database,
          data,
          val,
          path,
          img,
          path1,
          storage
        );

        res.status(200).json({
          success: true,
          compraId: result.compraId,
          newKey: result.newKey,
        });
      } catch (error) {
        console.error("Error writing data:", error);
        res.status(500).json({ error: "Error writing data" });
      }
    });
    // Read data from Firebase
    app.get("/read", async (req, res) => {
      const { path } = req.query; // Include estado in the query
      console.log("Received request to read path:", path);

      if (!database) {
        console.error("Firebase database is not initialized.");
        return res
          .status(500)
          .send("Internal server error: Database not initialized");
      }

      try {
        const decodedPath = decodeURIComponent(path);
        let data;

        // Fetch a single JSON object
        data = await readData(database, decodedPath); // Adjust this if necessary
        if (data) {
          res.status(200).json(data);
        } else {
          res
            .status(404)
            .json({ message: "No data available at the specified path." });
        }
      } catch (error) {
        console.error("Error reading data:", error);
        res
          .status(500)
          .json({ message: "Internal server error", error: error.message });
      }
    });

    
    app.get("/notification", async (req, res) => {
    try {
        const { token, titulo, texto } = req.query; // Extract query parameters

        if (!token || !titulo || !texto) {
            return res.status(400).json({ error: "Missing required parameters" });
        }

        

        await sendNotification(token, titulo, texto); // Ensure this function is awaited if async

        res.status(200).send("Notification sent successfully.");
    } catch (error) {
        console.error("Error sending notification:", error);
        res.status(500).json({ error: "Error sending notification data" });
    }
});

    const sendNotification = async (
      token,
      title,
      body,
      additionalData = {}
    ) => {
      try {
        // Construct the notification message
        const messages = {
          notification: {
            title,
            body,
          },
          data: additionalData, // Optional custom data payload
          token, // The recipient's FCM token
        };
        console.log(message);

        // Send the notification
        const response = await message.send(messages);
        console.log("Notification sent successfully:", response);
        return response; // Return response for further handling if needed
      } catch (error) {
        console.error("Error sending FCM notification:", error);
        throw error; // Rethrow the error to handle it elsewhere
      }
    };

    // Start the server only after routes are defined
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      
    });
  } catch (error) {
    console.error("Failed to initialize Firebase services or server:", error);
    process.exit(1); // Exit if Firebase initialization fails
  }
})();
