import {
  ref,
  get,
  query,
  orderByChild,
  startAfter,
  limitToLast,
  startAt,
  endAt,
  set,
  remove,
  update,
  orderByKey,
  limitToFirst,
  equalTo,
  push,
} from "firebase/database";

// Pass the initialized database and storage as arguments
export const writeData = async (database, path, data) => {
  console.log("Entering writeData with path:", path);

  try {
    // for (let i = 1; i <= 15; i++) {
    // }
    // Generate a unique ID using push
    const newRef = push(ref(database, path));

    // Add the unique ID to the data under the 'Codigo' key
    const dataWithCodigo = {
      ...data,
      Codigo: newRef.key, // Store the unique ID under 'Codigo'
    };

    // Set the data at the generated unique ID
    await set(newRef, dataWithCodigo);

    console.log("Data written successfully with Codigo:", newRef.key); // Log the unique ID key

    // Return the Codigo to the caller
  } catch (error) {
    console.error(`Error writing data to path ${path}:`, error);
    throw error; // Rethrow to handle at a higher level if needed
  }
};

// Pass the initialized database and storage as arguments
export const writeDataFavoritos = async (database, path, data, path1) => {
  console.log("Entering writeDataFavoritos with path:", path);

  try {
    // Generate a unique ID using push
    const newRef = push(ref(database, path));

    // Add the unique ID to the data under the 'Codigo' key
    const dataWithCodigo = {
      ...data,
      Codigo: newRef.key, // Store the unique ID under 'Codigo'
    };

    // Write data to the user's favorites path
    await set(newRef, dataWithCodigo);

    console.log("Data written successfully with Codigo:", newRef.key);

    // Update the product's favorites with the user's ID
    const productFavRef = ref(database, path1);

    await set(productFavRef, { Codigo: newRef.key });

    console.log("Product favorites updated successfully");

    // Return the Codigo to the caller
    return newRef.key;
  } catch (error) {
    console.error(`Error in writeDataFavoritos:`, error);

    // Handle the error by showing a dialog

    throw error; // Rethrow the error to propagate it if needed
  }
};

export const readData = async (database, path) => {
  console.log("Entering readData with path:", path);
  try {
    const snapshot = await get(ref(database, path));
    if (snapshot.exists()) {
      console.log("Data read successfully from path:", path);
      return snapshot.val();
    } else {
      console.warn("No data available at path:", path);
      return null;
    }
  } catch (error) {
    console.error(`Error reading data from path ${path}:`, error.message);
    throw error; // Rethrow to handle at a higher level if needed
  }
};

export const readDataPrecio = async (
  database,
  path,
  childKey = null, // Query key (e.g., 'Titulo')
  startString = null,
  endString = null,
  limit = 10, // Number of items to retrieve
  lastId = null // Pagination reference
) => {
  console.log("Entering readDataSearch with path:", path);

  try {
    let reference = ref(database, path);

    if (childKey) {
      const queryConstraints = [orderByChild(childKey)];

      // Apply start and end range filters
      if (startString) {
        queryConstraints.push(startAt(startString));
      }
      if (endString) {
        queryConstraints.push(endAt(endString + "\uf8ff"));
      }

      // Apply pagination
      if (lastId) {
        console.log(`Using lastId for pagination: ${lastId}`);
        queryConstraints.push(startAfter(lastId));
      }

      reference = query(reference, ...queryConstraints);
    }

    const snapshot = await get(reference);
    if (snapshot.exists()) {
      console.log("Data read successfully from path:", path);
      const allData = [];
      snapshot.forEach((childSnapshot) => {
        const item = {
          id: childSnapshot.key, // Include the key for tracking
          ...childSnapshot.val(),
        };
        allData.push(item);
      });

      // Sort by 'Precio' in ascending order
      const sortedData = allData.sort(
        (a, b) => (a.Precio || 0) - (b.Precio || 0)
      );

      // Retrieve only the last 10 items
      const limitedData = sortedData.slice(0, limit);

      return limitedData; // Return limited data and the last ID
    } else {
      console.warn("No data available at path:", path);
      return []; // Return an empty result if no data exists
    }
  } catch (error) {
    console.error(`Error reading data from path ${path}:`, error.message);
    throw error; // Rethrow to handle at a higher level if needed
  }
};

export const readDataWithLimit = async (
  database,
  path,
  lastId,
  limit,
  estado
) => {
  console.log("Entering readDataWithLimit with path:", path, lastId);
  try {
    let queryRef = ref(database, path);

    if (lastId) {
      queryRef = query(
        queryRef,
        orderByKey(),
        endAt(lastId),
        limitToLast(limit)
      );
    } else {
      queryRef = query(queryRef, limitToLast(limit));
    }

    const snapshot = await get(queryRef);
    if (snapshot.exists()) {
      console.log("Data read successfully with limit from path:", path);
      const filteredData = [];

      snapshot.forEach((childSnapshot) => {
        const childData = childSnapshot.val();

        if (lastId === "Unico") {
          filteredData.unshift(childData); // Add to the beginning to maintain order
        }
        if (lastId !== undefined && childData.Codigo !== lastId) {
          console.log(lastId, snapshot.size);
          filteredData.unshift(childData); // Add to the beginning to maintain order
        }
      });
      // if (lastId) {
      //   filteredData.pop(); // Remove the last entry if it overlaps with lastId
      // }
      return filteredData;
    } else {
      console.warn("No data available with limit at path:", path);
      return [];
    }
  } catch (error) {
    console.error(
      `Error reading data with limit from path ${path}:`,
      error.message
    );
    throw error; // Rethrow to handle at a higher level if needed
  }
};
export const readDataSearch = async (
  database,
  path,
  childKey,
  startString,
  limit = 10,
  lastKey
) => {
  console.log("Starting optimized readDataSearch with path:", path);

  try {
    if (!childKey) {
      throw new Error("childKey is required for filtering.");
    }
    if (!startString) {
      throw new Error("startString is required for searching.");
    }

    // Define query constraints
    const queryConstraints = [
      orderByChild(childKey), // Order by the specified child key
      startAt(startString), // Start matching the specified string
      endAt(startString.toLowerCase() + "\uf8ff"), // Include matching prefix
    ];

    console.log("Query constraints:", queryConstraints, lastKey);

    // Execute the query
    const reference = query(ref(database, path), ...queryConstraints);
    const snapshot = await get(reference);

    if (!snapshot.exists()) {
      console.warn("No data available for the specified query.");
      return { data: [], lastKey: null };
    }

    // Process and format the retrieved data
    const allResults = [];
    snapshot.forEach((childSnapshot) => {
      const data = {
        id: childSnapshot.key, // Firebase key
        ...childSnapshot.val(),
      };
      if (data.Titulo && data.Titulo.includes(startString)) {
        allResults.push(data);
      }
    });

    console.log("All retrieved and filtered results:", allResults);

    // If lastKey is provided, find its position
    let filteredResults = allResults;
    if (lastKey !== "") {
      const lastIdIndex = allResults.findIndex((item) => item.id === lastKey);
      filteredResults = allResults.slice(
        lastIdIndex + 1,
        lastIdIndex + 1 + limit
      );
      console.log("Filtered results after lastKey:", filteredResults);
    } else {
      filteredResults = allResults.slice(0, limit);
    }

    console.log("Number of results after pagination:", filteredResults.length);

    // Identify the new last key for pagination
    const newLastKey =
      filteredResults.length > 0
        ? filteredResults[filteredResults.length - 1].id
        : null;

    console.log("Retrieved data:", filteredResults);
    console.log("New lastKey:", newLastKey);

    return { data: filteredResults, lastKey: newLastKey };
  } catch (error) {
    console.error(`Error in readDataSearch: ${error.message}`);
    throw error; // Handle at a higher level if necessary
  }
};

export const readDataWithFiltering = async (
  database,
  path,
  lastId,
  limit,
  estado,
  childKey,
  clave
) => {
  console.log("Entering readDataWithFiltering with path:", path);

  try {
    if (!childKey) {
      throw new Error("childKey is required for filtering.");
    }

    // Base query: Filter by `childKey` equal to `estado`
    let queryRef = query(
      ref(database, path),
      orderByChild(childKey),
      equalTo(estado),
      limitToFirst(limit + 1) // Fetch one extra item to handle pagination
    );

    // Fetch data from Firebase
    const snapshot = await get(queryRef);

    if (snapshot.exists()) {
      console.log("Data retrieved successfully from path:", path);

      // Prepare the result array
      let allData = [];
      snapshot.forEach((childSnapshot) => {
        const item = {
          id: childSnapshot.key, // Store the key for pagination
          ...childSnapshot.val(),
        };
        allData.push(item);
      });

      if (clave !== undefined) {
        console.log("Filtering data for clave:", clave);
        allData = allData.filter((item) => {
          console.log(item);
          // Convert item values to strings and check if any includes `clave`
          return Object.values(item).some(
            (value) =>
              typeof value === "string" &&
              value.toLowerCase().includes(clave.toLowerCase())
          );
        });
      }
      // Apply client-side pagination
      let paginatedData = allData;
      if (lastId) {
        const lastIdIndex = allData.findIndex((item) => item.id === lastId);
        paginatedData = allData.slice(lastIdIndex + 1, lastIdIndex + 1 + limit);
      } else {
        paginatedData = allData.slice(0, limit);
      }

      // Determine the new `lastId` for pagination
      const newLastId =
        paginatedData.length > 0
          ? paginatedData[paginatedData.length - 1].id
          : null;

      console.log("Paginated data:", paginatedData);
      console.log("New lastId for pagination:", newLastId);

      // Return the paginated data and `lastId`
      return { data: paginatedData, lastId: newLastId };
    } else {
      console.warn("No data available for the specified query.");
      return { data: [], lastId: null }; // Return empty results if no data is found
    }
  } catch (error) {
    console.error(`Error reading data from path ${path}:`, error.message);
    throw error;
  }
};

export const updateData = async (database, path, updates) => {
  console.log("Entering updateData with updates:", updates);
  try {
    await update(ref(database, path), updates); // Apply updates to the database
    console.log("Data updated successfully with updates:", updates);
  } catch (error) {
    console.error(`Error updating data:`, error.message);
    throw error; // Rethrow to handle at a higher level if needed
  }
};

export const deleteData = async (database, path) => {
  console.log("Entering deleteData with path:", path);
  try {
    await remove(ref(database, path));
    console.log("Data deleted successfully at path:", path);
  } catch (error) {
    console.error(`Error deleting data at path ${path}:`, error.message);
    throw error; // Rethrow to handle at a higher level if needed
  }
};

const getCurrentTimestamp = () => Date.now();

export const subirCompra = async (
  database,
  productos,
  valStatic,
  path,
  img,
  path1,
  storage
) => {
  try {
    const comprasArray = await Promise.all(
      productos.map(async (producto) => {
        const compraData = {
          ...producto,
          Fecha: getCurrentTimestamp(),
        };

        const newRef = push(ref(database, path1));
        compraData.Codigo = newRef.key; // codigo de exterior

        await set(newRef, compraData);

        return { id: newRef.key, vendedor: producto.Vendedor };
      })
    );

    // Capture both CompraId and newKey from subirOtro
    const result = await subirOtro(
      database,
      comprasArray,
      valStatic,
      path,
      path1
    );
    return result; // Propagate the response
  } catch (error) {
    console.error("Error updating MisCompras:", error);
    throw error;
  }
};

export const subirOtro = async (
  database,
  comprasArray,
  statico,
  path,
  path1
) => {
  try {
    const newRef = push(ref(database, path));
    statico.Codigo = newRef.key;
    statico.CompraId = getCurrentTimestamp();

    // Set the data at the new reference
    await set(newRef, statico);

    // Save each product in the new database path
    await Promise.all(
      comprasArray.map(async (item) => {
        const itemPath = `${path}/${newRef.key}/Productos/${item.id}`;
        await updateData(database, itemPath, item);
      })
    );
    //activar maxana
    await Promise.all(
      comprasArray.map(async (item) => {
        updateData(database, `${path1}/${item.id}`, { id: newRef.key });
      })
    );

    console.log("New reference key:", newRef.key);
    return { compraId: statico.CompraId, newKey: newRef.key }; // Return both CompraId and new key
  } catch (error) {
    console.error("Error while uploading data:", error);
    throw error; // Propagate the error
  }
};

export const readDataPutnt = async (
  database,
  path,
  categoryKey,
  subcategoryKey,
  codigo,
  PESO_FAVORITOS = 2
) => {
  try {
    // Determine the field to order by: 'Subcategoria' if defined, otherwise 'Tipo'

    // Create the query with the appropriate orderByChild field
    const queryRef = query(
      ref(database, path),
      orderByChild(categoryKey),
      equalTo(subcategoryKey)
    );

    // Fetch the snapshot from the database
    const snapshot = await get(queryRef);

    if (!snapshot.exists()) {
      console.warn(
        `No data available for path: ${path} and category: ${categoryKey}`
      );
      return []; // Return an empty array if no data is found
    }

    console.log("Data retrieved successfully from path:", path);

    const rawData = snapshot.val();

    // Process and filter data
    const filteredData = Object.entries(rawData)
      .filter(([_, item]) => item.Codigo !== codigo) // Filtering out the item with the given 'codigo'
      .map(([id, item]) => ({
        id,
        ...item,
        puntuacion: calculateScore(item, PESO_FAVORITOS), // Calculate score
      }));

    // Sort data by puntuacion in descending order
    const sortedData = filteredData.sort((a, b) => b.puntuacion - a.puntuacion);
    let limitedData;
    // Limit to top 4 results
    if (categoryKey === "Categoria") {
      limitedData = sortedData.slice(0, 10);
    } else {
      limitedData = sortedData.slice(0, 4);
    }

    return limitedData;
  } catch (error) {
    console.error(`Error reading data from path ${path}:`, error.message);
    throw error;
  }
};

const calculateScore = (item, PESO_FAVORITOS) => {
  // console.log(
  //   Object.keys(item.Visitas).length,
  //   Object.keys(item.Favoritos).length
  // );
  const visitasCount = item.Vistos ? Math.abs(item.Vistos) : 0;
  const compras = item.Compras ? 0 : 1;

  const favoritosCount = item.Favoritos ? 0 : 1;
  return visitasCount + compras + favoritosCount * PESO_FAVORITOS;
};

/**
 * Send FCM Notification
 * @param {string} token - The FCM device token to which the notification will be sent
 * @param {string} title - Title of the notification
 * @param {string} body - Body of the notification
 * @param {object} additionalData - Additional data payload (optional)
 */
