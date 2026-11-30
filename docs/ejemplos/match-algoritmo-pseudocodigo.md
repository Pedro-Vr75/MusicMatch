# Pseudocódigo del Match

Este ejemplo describe el algoritmo, no una métrica oficial de Spotify.

## Normalización

1. Convertir nombres a minúsculas.
2. Quitar espacios al principio/final.
3. Unificar espacios repetidos.
4. Para una versión más robusta, preferir IDs internos estables elegidos desde un catálogo permitido.
5. Eliminar duplicados.

## Jaccard

Para dos conjuntos A y B:

`similitud = tamaño(intersección(A, B)) / tamaño(unión(A, B)) * 100`

Si ambos conjuntos están vacíos, definir explícitamente el resultado; recomendación: marcar la categoría como «sin datos» y no tratarla como coincidencia total.

## Combinación propuesta

`match = pesoArtistas * similitudArtistas + pesoCanciones * similitudCanciones`

Los pesos se expresan como fracciones y deben sumar 1. Por ejemplo, 0.6 y 0.4.

## Reglas de UX

- Mostrar número de elementos compartidos.
- Mostrar el porcentaje y explicar que es una estimación de MusicMatch.
- No comparar datos de escucha obtenidos de Spotify sin autorización de política.
- Si falta una categoría, mostrar «datos insuficientes» o recalcular pesos de manera documentada.
