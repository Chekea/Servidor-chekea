const express = require("express");
const cors = require("cors");
const path = require("path");
const {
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
} = require("./firebase/firebaseLogics");
const { initializeFirebase } = require("./firebaseAdmin");
const { analizar } = require("./firebase/ayuda");
const { get, push, ref, remove, update } = require("firebase/database");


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

    // Write data to Firebase existe en el  client
    app.post("/write", async (req, res) => {
      const { path, data, mode, path1 } = req.body;
      console.log(`Writing data to path: ${path}`);
      try {
        console.log(data, path);
        if (mode === "Favoritos") {
          console.log(path1);
          const codigo = await writeDataFavoritos(database, path, data, path1);
          res.status(201).json({ Codigo: codigo }); // Send back Codigo
        } else {
          console.log("entra en write");
          writeData(database, path, data);
        }
      } catch (error) {
        console.error("Error writing data:", error);
        res.status(500).json({ error: "Error writing data" });
      }
    });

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

    app.get("/recomendacion", async (req, res) => {
      const { path, childkey, subcategory, codigo } = req.query;

      console.log(req.query);
      console.log(childkey, "wettin", "recomendacion");
      if (!path || !childkey) {
        return res.status(400).json({
          error: "Missing required query parameters: path or childkey",
        });
      }

      try {
        console.log(subcategory, childkey);
        // Ensure readDataPutnt resolves before proceeding

        const data = await readDataPutnt(
          database,
          path,
          childkey,
          subcategory,
          codigo
        );

        if (data && data.length > 0) {
          res.status(200).json(data); // Send fetched data as JSON response
        } else {
          res
            .status(404)
            .json({ message: "No data found for the provided criteria." });
        }
      } catch (error) {
        console.error("Error reading data:", error);
        res
          .status(500)
          .json({ error: "An error occurred while fetching data." });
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

    app.get("/search", async (req, res) => {
      const {
        path,
        childkey,
        startString,
        endString,
        limit = 8,
        lastId,
      } = req.query; // Include estado in the query
      console.log("Received request to read path:", req.query);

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
        data = await readDataSearch(
          database,
          decodedPath,
          childkey,
          startString,
          limit,
          lastId
        ); // Adjust this if necessary
        if (data) {
          console.log(data);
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
    app.get("/searchprecio", async (req, res) => {
      const {
        path,
        childkey,
        startString,
        endString,
        limit = 8,
        lastId,
      } = req.query; // Include estado in the query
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
        data = await readDataPrecio(
          database,
          decodedPath,
          childkey,
          startString,
          endString,
          limit,
          lastId
        ); // Adjust this if necessary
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
    app.get("/fetchWithPagination", async (req, res) => {
      const { path, estado, lastId, limit = 8 } = req.query;
      console.log("Received request to read path with pagination:", path);
      console.log("Filtering by estado:", estado);
      console.log("Starting from lastId:", lastId);

      if (!database) {
        console.error("Firebase database is not initialized.");
        return res
          .status(500)
          .send("Internal server error: Database not initialized");
      }

      try {
        const decodedPath = decodeURIComponent(path);
        const data = await readDataWithLimit(
          database,
          path,
          lastId,
          limit,
          estado
        );

        res.status(200).json(data);
      } catch (error) {
        console.error("Error reading data:", error);
        res
          .status(500)
          .json({ message: "Internal server error", error: error.message });
      }
    });

    app.get("/fetchWithFiltering", async (req, res) => {
      const { path, estado, lastId, limit = 8, childkey, clave } = req.query;
      console.log("Received request to read path with pagination:", path);
      console.log("Filtering by estado:", estado);
      console.log("Starting from lastId:", lastId);

      if (!database) {
        console.error("Firebase database is not initialized.");
        return res
          .status(500)
          .send("Internal server error: Database not initialized");
      }

      try {
        const decodedPath = decodeURIComponent(path);
        const data = await readDataWithFiltering(
          database,
          path,
          lastId,
          limit,
          estado,
          childkey,
          clave
        );

        res.status(200).json(data);
      } catch (error) {
        console.error("Error reading data:", error);
        res
          .status(500)
          .json({ message: "Internal server error", error: error.message });
      }
    });

    // Update data in Firebase
    app.put("/update", async (req, res) => {
      const { path, data } = req.body;
      console.log(`Updating data at path: ${path}`);
      try {
        await updateData(database, path, data);
        res.status(200).send("Data updated successfully.");
      } catch (error) {
        console.error("Error updating data:", error);
        res.status(500).json({ error: "Error updating data" });
      }
    });

    // Delete data from Firebase
    app.delete("/delete", async (req, res) => {
      const { paths } = req.body; // Extract 'paths' from the request body
      console.log("Deleting data from paths:", paths);

      try {
        // Start a transaction or batch operation if using Firebase
        // Using a simple promise structure for sequential delete operations.
        const deletionPromises = paths.map(async (path) => {
          console.log(`Deleting data at path: ${path}`);
          // Add your actual deletion logic here, for example with Firebase:
          await remove(ref(database, path)); // Uncomment and replace with your deletion method
        });

        // Wait for all deletions to complete
        await Promise.all(deletionPromises);

        res.status(200).send("Data deleted successfully.");
      } catch (error) {
        console.error("Error deleting data:", error);
        // If any error occurs, respond with an error status and message
        res.status(500).json({ error: "Error deleting data" });
      }
    });
    app.get("/notification", async (req, res) => {
      const { paths, titulo, texto } = req.query; // Extract 'paths' from the request body

      try {
        // Start a transaction or batch operation if using Firebase
        // Using a simple promise structure for sequential delete operations.
        const { token } = await readData(database, paths); // Adjust this if necessary
        console.log(token, "data");
        sendNotification(token, titulo, texto);
        // await enviarnotificacion(
        //   '5fpStackDQaRj0wH4o8zS7tgnJV2',// usuario del sistema
        //   'Nuevo Pedido',
        //   'Verifique y contacte al solicitante',
        // );
        res.status(200).send("Data deleted successfully.");
      } catch (error) {
        console.error("Error deleting data:", error);
        // If any error occurs, respond with an error status and message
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

    // const readData = async () => {
    //   try {
    //     const snapshot = await get(ref(database, "GE/Exterior/Prod"));
    //     let count = 0;
    //     if (snapshot.exists()) {
    //       snapshot.forEach((childSnapshot) => {
    //         const product = childSnapshot.val(); // Get product data
    //         const productId = childSnapshot.key; // Get product ID (key)
    //         //pantalon y trajes y hay objetos si tipo
    //         if (product.Peso === undefined || product.Dimension === undefined) {
    //           // if (
    //           //   product.Titulo.toLowerCase().includes("adorno") ||
    //           //   product.Titulo.toLowerCase().includes("pegatina") ||
    //           //   product.Titulo.toLowerCase().includes("adhesiva")
    //           // ) {
    //           //   // updateData(database, `GE/Exterior/Prod/${productId}`, {
    //           //   //   Peso: 1.1,
    //           //   //   Dimension: 0.0025,
    //           //   // });
    //           //   console.log(product.Titulo, "titulo", product.Tipo, "tiPO");
    //           // }
    //           // console.log(
    //           //   product.Titulo,
    //           //   "titulo",
    //           //   product.Subcategoria,
    //           //   "tiPO"
    //           // );
    //           // updateData(database, `GE/Exterior/Prod/${productId}`, {
    //           //   Peso: 1.2,
    //           //   Dimension: 0.0025,
    //           // });
    //           let updated = false;
    //           // // Check if the product title exists in the predefined array of products
    //           // productos.forEach((producto) => {
    //           //   if (product.Titulo === producto.Titulo) {
    //           //     // Update the product with the Peso and Dimension values
    //           //     updateData(database, `GE/Exterior/Prod/${productId}`, {
    //           //       Peso: producto.Peso,
    //           //       Dimension: producto.Dimension,
    //           //     });
    //           //     console.log(`Updated product: ${product.Titulo}`);
    //           //   }
    //           // });

    //           // If no match was found, log the title without updates
    //         }
    //       });
    //       console.log(count, "count");
    //     } else {
    //       console.warn("No data available at path:");
    //       return null;
    //     }
    //   } catch (error) {
    //     console.error(`Error reading data:`, error.message);
    //     throw error; // Rethrow to handle at a higher level if needed
    //   }
    // };

    // Start the server only after routes are defined
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      // readData();

      // sendNotification(
      //   "ceIaDqDzR9KZB58X3ZHboh:APA91bHaLOkRaP2IaUYGjtbZ4SYgADiWN1RhoPO8QSxM8WVCiocLAc_OXsJIV1yOYHOChUR5HdnZZGyFmOVs09aWXICFjpd7BlQZsKBitAoKECjVd401QB4",
      //   "Hola",
      //   "Como vais"
      // );
    });
  } catch (error) {
    console.error("Failed to initialize Firebase services or server:", error);
    process.exit(1); // Exit if Firebase initialization fails
  }
})();
