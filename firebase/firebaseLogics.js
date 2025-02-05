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
} from "firebase/database"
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

 const subirOtro = async (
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
