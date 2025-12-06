const PostForm = ({
  postData,
  images,
  newFiles,
  handleChange,
  handleFileChange,
  removeExistingImage,
  handleSubmit,
}) => {
  return (
    <form id="post-form" onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Título
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={postData.title}
          onChange={handleChange}
          className="input-form"
          required
        />
      </div>
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Descripción
        </label>
        <textarea
          id="description"
          name="description"
          value={postData.description}
          onChange={handleChange}
          rows="6"
          className="input-form"
          required
        ></textarea>
      </div>
      <div>
        <label
          htmlFor="images"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Imágenes (Máx 5)
        </label>
        <input
          type="file"
          id="images"
          name="images"
          onChange={handleFileChange}
          multiple
          accept="image/*"
          className="mt-1 block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>
      {(images.length > 0 || newFiles.length > 0) && (
        <div className="p-2 border rounded-md border-gray-300 dark:border-gray-700">
          <h4 className="text-sm font-semibold mb-2 text-gray-800 dark:text-gray-200">
            Gestionar Imágenes
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div key={index} className="border p-2 rounded relative">
                <img
                  src={image.url}
                  alt={`Imagen ${index + 1}`}
                  className="w-full h-24 object-cover rounded"
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold"
                >
                  ×
                </button>
              </div>
            ))}
            {newFiles.map((file) => (
              <div
                key={file.name}
                className="border p-2 rounded bg-green-50 dark:bg-green-900/20"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt="Previsualización"
                  className="w-full h-24 object-cover rounded"
                />
                <p className="text-xs mt-2 truncate text-gray-700 dark:text-gray-300">
                  Nuevo: {file.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div>
        <label
          htmlFor="linkUrl"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Link Externo (Opcional)
        </label>
        <input
          type="url"
          id="linkUrl"
          name="linkUrl"
          value={postData.linkUrl}
          onChange={handleChange}
          placeholder="https://ejemplo.com"
          className="input-form"
        />
      </div>
    </form>
  );
};

export default PostForm;
