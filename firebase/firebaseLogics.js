import {
  ref,
  get,
  set,
  update,
  push,
} from "firebase/database"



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
