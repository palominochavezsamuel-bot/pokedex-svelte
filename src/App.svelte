<!-- Componente principal: aquí consumo la API PokeAPI, hago la paginación
     y la búsqueda por nombre -->
<script>
  import PokemonCard from './lib/PokemonCard.svelte';

  // Dirección de la API y cuántas tarjetas muestro por página
  const API = 'https://pokeapi.co/api/v2/pokemon';
  const POR_PAGINA = 12;

  // Variables con $state: cuando cambian, la pantalla se actualiza sola
  let pokemones = $state([]);       // los Pokémon que se ven en pantalla
  let pagina = $state(1);           // página actual
  let total = $state(0);            // total de Pokémon que hay en la API
  let busqueda = $state('');        // lo que escribo en el buscador
  let modoBusqueda = $state(false); // true cuando estoy mostrando una búsqueda
  let cargando = $state(false);     // true mientras espero la respuesta
  let error = $state('');           // mensaje de error, vacío si todo bien

  // Calculo cuántas páginas hay en total
  const totalPaginas = $derived(Math.ceil(total / POR_PAGINA));

  // Trae los Pokémon de la página actual
  async function cargarPagina() {
    cargando = true;
    error = '';
    modoBusqueda = false;
    try {
      // offset es cuántos Pokémon se saltan (página 1 = 0, página 2 = 12...)
      const offset = (pagina - 1) * POR_PAGINA;

      // Primero pido el listado, que solo trae nombre y url
      const res = await fetch(`${API}?limit=${POR_PAGINA}&offset=${offset}`);
      if (!res.ok) throw new Error('No se pudo cargar la lista de Pokémon.');
      const data = await res.json();
      total = data.count;

      // El listado no trae imagen ni tipos, así que pido el detalle de cada uno.
      // Promise.all hace todas las peticiones a la vez
      pokemones = await Promise.all(
        data.results.map(async (p) => (await fetch(p.url)).json())
      );
    } catch (e) {
      // Si falla algo muestro el error
      error = e.message;
      pokemones = [];
    } finally {
      cargando = false;
    }
  }

  // Busca un Pokémon por su nombre
  async function buscar(event) {
    event.preventDefault(); // para que el formulario no recargue la página
    const nombre = busqueda.trim().toLowerCase(); // la API pide minúsculas

    // Si no escribí nada, vuelvo al listado normal
    if (!nombre) {
      pagina = 1;
      return cargarPagina();
    }

    cargando = true;
    error = '';
    modoBusqueda = true;
    try {
      const res = await fetch(`${API}/${nombre}`);
      // Si no existe la API responde 404
      if (!res.ok) throw new Error(`No se encontró ningún Pokémon llamado "${nombre}".`);
      pokemones = [await res.json()];
    } catch (e) {
      error = e.message;
      pokemones = [];
    } finally {
      cargando = false;
    }
  }

  // Botones de paginación
  function siguiente() {
    pagina++;
    cargarPagina();
  }

  function anterior() {
    pagina--;
    cargarPagina();
  }

  // Botón "Ver todos": limpia el buscador y vuelve a la página 1
  function limpiar() {
    busqueda = '';
    pagina = 1;
    cargarPagina();
  }

  // Al abrir la app se carga la primera página
  cargarPagina();
</script>

<!-- Cambia el título de la pestaña del navegador -->
<svelte:head>
  <title>Pokédex con Svelte</title>
</svelte:head>

<main class="contenedor">
  <h1 class="titulo">Pokédex con Svelte</h1>
  <p class="subtitulo">Datos consumidos desde la API pública PokeAPI</p>

  <!-- Buscador. Con bind:value lo que escribo se guarda en la variable busqueda -->
  <form class="buscador" onsubmit={buscar}>
    <input
      type="text"
      placeholder="Buscar por nombre (ej: pikachu)"
      bind:value={busqueda}
    />
    <button type="submit" class="boton">Buscar</button>
    <button type="button" class="boton" onclick={limpiar}>Ver todos</button>
  </form>

  <!-- Solo se muestra si hay un error -->
  {#if error}
    <p class="mensaje error">{error}</p>
  {/if}

  <!-- Mientras carga muestra un mensaje, cuando termina muestra las tarjetas -->
  {#if cargando}
    <p class="mensaje">Cargando...</p>
  {:else}
    <div class="grid">
      <!-- Una tarjeta por cada Pokémon, le paso el objeto al componente hijo -->
      {#each pokemones as pokemon (pokemon.id)}
        <PokemonCard {pokemon} />
      {/each}
    </div>
  {/if}

  <!-- Paginación: no se muestra en una búsqueda ni cuando hay error -->
  {#if !modoBusqueda && !error}
    <nav class="paginacion">
      <!-- Se desactiva en la primera página o mientras carga -->
      <button class="boton" onclick={anterior} disabled={pagina === 1 || cargando}>
        Anterior
      </button>
      <span>Página {pagina} de {totalPaginas}</span>
      <button
        class="boton"
        onclick={siguiente}
        disabled={pagina === totalPaginas || cargando}
      >
        Siguiente
      </button>
    </nav>
  {/if}
</main>
