<template>
  <div class="app">
    <!-- NAVBAR -->
    <header class="header">
      <div class="container">
        <h1>AI SQL Demo</h1>
        <span class="tag">LLM → SQL → Result</span>
      </div>
    </header>

    <!-- MAIN CONTENT -->
    <main class="main">
      <slot />
    </main>

    <!-- FOOTER -->
    <footer class="footer">
      <small>Nuxt 4 • AI Demo</small>
    </footer>
  </div>
</template>
