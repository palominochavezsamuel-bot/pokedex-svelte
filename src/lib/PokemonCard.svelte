<!-- Componente PokemonCard: dibuja la tarjeta de un solo Pokémon.
     Los datos se los manda App.svelte, aquí no se llama a la API. -->
<script>
  // Aquí recibo el objeto "pokemon" que me manda el componente App
  let { pokemon } = $props();

  // Saco la imagen oficial; si no hay, uso el sprite normal
  const imagen = $derived(
    pokemon.sprites.other?.['official-artwork']?.front_default ??
    pokemon.sprites.front_default
  );

  // La API trae los tipos dentro de objetos, con map me quedo solo con los nombres
  const tipos = $derived(pokemon.types.map((t) => t.type.name));
</script>

<article class="card">
  <!-- padStart rellena con ceros para que quede #007 en vez de #7 -->
  <span class="numero">#{String(pokemon.id).padStart(3, '0')}</span>

  <img src={imagen} alt={pokemon.name} loading="lazy" />

  <h2>{pokemon.name}</h2>

  <!-- Recorro la lista de tipos y pinto uno por uno -->
  <div class="tipos">
    {#each tipos as tipo}
      <span class="tipo">{tipo}</span>
    {/each}
  </div>

  <!-- La API da altura en decímetros y peso en hectogramos, por eso divido entre 10 -->
  <p class="datos">
    <strong>Altura:</strong> {pokemon.height / 10} m &nbsp;|&nbsp;
    <strong>Peso:</strong> {pokemon.weight / 10} kg
  </p>
</article>

<style>
  /* Tarjeta con borde y sombra */
  .card {
    position: relative;
    background: #fff;
    border: 2px solid #1f2937;
    border-radius: 12px;
    padding: 12px;
    text-align: center;
    box-shadow: 4px 4px 0 #1f2937;
  }
  /* Número en la esquina de arriba */
  .numero {
    position: absolute;
    top: 8px;
    left: 10px;
    font-weight: bold;
    color: #6b7280;
  }
  img {
    width: 150px;
    height: 150px;
    object-fit: contain;
  }
  h2 {
    margin: 4px 0;
    text-transform: capitalize;
    font-size: 1.3rem;
  }
  /* Los tipos quedan uno al lado del otro */
  .tipos {
    display: flex;
    gap: 6px;
    justify-content: center;
    margin-bottom: 8px;
  }
  .tipo {
    background: #dc2626;
    color: #fff;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 0.85rem;
    text-transform: capitalize;
  }
  .datos {
    font-size: 0.9rem;
    margin: 0;
  }
</style>
