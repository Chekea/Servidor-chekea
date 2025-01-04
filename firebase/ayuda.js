export let analizar = (cod, valores) => {
  if (!Array.isArray(valores)) {
    console.error("Expected valores to be an array, but got:", valores);
    return false; // Return false or handle the case as needed
  }

  const checkmar = (obj) => obj.Codigo === cod;

  return valores.some(checkmar);
};
