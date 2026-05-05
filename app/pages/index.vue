<script setup>
const question = ref("");
const response = ref(null);
const loading = ref(false);
const error = ref(null);
const requestId = ref("");

const modeMeta = computed(() => {
  const mode = response.value?.mode;
  if (mode === "ai") return { label: "AI mode", cls: "badge badge--ai" };
  if (mode === "mock") return { label: "Mock mode", cls: "badge badge--mock" };
  if (mode === "fallback-error")
    return { label: "Fallback mode", cls: "badge badge--fallback" };
  return null;
});

const submit = async () => {
  if (!question.value.trim()) return;
  loading.value = true;
  error.value = null;
  response.value = null;
  requestId.value = "";

  try {
    const rawResponse = await $fetch.raw("/api/query", {
      method: "POST",
      body: { question: question.value },
    });
    requestId.value = rawResponse.headers.get("x-request-id") || "";
    response.value = rawResponse._data;
  } catch (e) {
    requestId.value = e?.response?.headers?.get("x-request-id") || "";
    error.value = e.data?.statusMessage ?? e.message ?? "Unknown error";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="card">
    <h2>Ask a question</h2>

    <div class="input-row">
      <input
        v-model="question"
        placeholder="e.g. list all products under 200"
        @keydown.enter="submit"
      />
      <button :disabled="loading" @click="submit">
        {{ loading ? "Loading…" : "Ask" }}
      </button>
    </div>

    <p v-if="error" class="error">Error: {{ error }}</p>
    <p v-if="requestId" class="request-id">Request ID: {{ requestId }}</p>

    <div v-if="response">
      <div class="result-header">
        <span v-if="modeMeta" :class="modeMeta.cls">{{ modeMeta.label }}</span>
      </div>

      <div class="section-title">Generated SQL</div>
      <pre>{{ response.sql }}</pre>

      <template v-if="response.result && response.result.length">
        <div class="section-title">Result</div>
        <pre>{{ JSON.stringify(response.result, null, 2) }}</pre>
      </template>

      <p v-else-if="response.mode === 'ai'" class="info">
        AI mode generated SQL only; query execution is mocked in this demo.
      </p>
    </div>
  </div>
</template>
