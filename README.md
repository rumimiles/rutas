# Rumimiles | ¿Dónde nos metemos hoy?

Senderismo con un puntito más. Versión pública para GitHub Pages.

## Publicar

1. Crea un repositorio público, por ejemplo `rumimiles-rutas`.
2. Sube el contenido de este paquete **incluida la carpeta `.github`**, manteniendo la estructura. La rama debe llamarse `main`.
3. En **Settings → Pages → Build and deployment**, elige **GitHub Actions**.
4. Si el primer despliegue no arrancó al subir los archivos, entra en **Actions → Publicar Rumimiles → Run workflow**. Cuando termine, copia la dirección que aparece en **Settings → Pages**.

Por terminal, desde la carpeta descomprimida, la opción equivalente para los dos primeros pasos es iniciar Git y publicar en tu cuenta con GitHub CLI:

```sh
git init -b main
git add .
git commit -m "Publicar Rumimiles"
gh repo create rumimiles-rutas --public --source . --push
```

Para probar localmente, abre `http://localhost:8000` después de ejecutar `python3 -m http.server 8000 --directory site`. Abrir `index.html` como archivo local puede bloquear la carga de los ficheros JSON y JavaScript.

## Datos

- `site/routes.json` contiene las fichas y la selección por pestañas. Los enlaces a las cuatro colecciones originales están dentro de las pestañas. Las tarjetas son una selección de fichas disponibles. Para sustituir imágenes, actualiza foto y créditos juntos.
- `site/games.json` contiene los textos de los tres juegos. `site/gear.json` contiene el material seleccionable. Las marcas son locales al navegador.
- La previsión proviene de Open-Meteo. Los boletines automáticos corresponden a rutas con zona del Centro de Aludes de Aragón. La web consulta su fuente directamente y la publicación de GitHub incluye un respaldo que se refresca con el workflow. Las fichas comprueban la vigencia del boletín. Para las demás zonas, usa los enlaces oficiales de la ficha.
- «Plan rico» contiene una selección revisable con enlaces a Maps. Los lugares de pernocta proceden de fichas enlazadas; comprueba la señalización local.

## Actualizar un repositorio ya publicado

1. Descomprime el ZIP nuevo.
2. En la pestaña **Code** de tu repositorio, pulsa su nombre para volver a la raíz. En **Add file → Upload files**, arrastra la carpeta `site` completa desde el ZIP descomprimido y pulsa **Commit changes** en `main`. Al terminar, `site/index.html` debe continuar directamente dentro de `site`.
3. Espera al ✓ verde en **Actions → Publicar Rumimiles**. Abre tu enlace de siempre y recarga la página.

La configuración de publicación incluida en el ZIP es la misma que en la primera versión.
