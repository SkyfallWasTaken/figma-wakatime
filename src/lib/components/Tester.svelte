<script lang="ts">
  import { onMount } from "svelte";
  import { wakaApiKey, apiUrl } from "@/lib/store";
  import WakaTime from "@/lib/wakatime";
  import { log } from "@/lib/util";
  import { fade } from "svelte/transition";

  import Check from "lucide-svelte/icons/check";
  import X from "lucide-svelte/icons/x";

  let testing = $state(false);
  let passed = $state(false);
  let ran = $state(false);

  async function testWakaConnection(apiKey: string, apiUrl: string) {
    const wakatime = new WakaTime(apiKey, apiUrl);

    try {
      const testHeartbeat = {
        entity: `figma-wakatime-${Date.now()}.txt`,
        type: "file" as const,
        time: Date.now() / 1000,
        project: "welcome",
        language: "text",
        category: "designing" as const,
        is_write: false,
      };

      await wakatime.trySendHeartbeats([testHeartbeat]);
      passed = true;
      log.info("WakaTime API test succeeded");
    } catch (error) {
      passed = false;
      log.error("WakaTime API test failed:", error);
    }
    ran = true;
  }

  onMount(() => {
    $effect(() => {
      testing = true;
      if ($wakaApiKey && $apiUrl && $apiUrl.trim() !== "") {
        testWakaConnection($wakaApiKey, $apiUrl);
      } else {
        ran = false;
        passed = false;
      }
      testing = false;
    });
  });
</script>

<div class="flex flex-col gap-4">
  <div
    class="card transition-colors duration-300 ease-in-out {passed
      ? 'bg-primary text-primary-content'
      : ran && !passed
        ? 'bg-error text-error-content'
        : 'bg-base-200'} w-full shadow-xl"
    transition:fade={{ duration: 100 }}
  >
    <div class="p-5">
      {#if testing}
        <div class="card-title">Testing connection...</div>
        <p class="mt-2 text-base">Checking connection to WakaTime...</p>
      {:else if ran}
        <h2 class="card-title">
          {#if passed}
            <span>You're good to go!</span>
          {:else}
            <span>Uh oh, something went wrong</span>
          {/if}
        </h2>

        <p class="text-base mb-2">
          {#if passed}
            You're ready to start tracking your Figma activity!
          {:else}
            Double check your configuration and try again.
          {/if}
        </p>

        {#if passed}
          <Check class="w-5 h-5 mr-1" />
        {:else}
          <X class="w-5 h-5 mr-1" />
        {/if}
        <p class="text-base">Sent WakaTime heartbeat</p>
      {:else}
        <div class="card-title">Initializing...</div>
        <p class="mt-2 text-base">Waiting for WakaTime configuration...</p>
      {/if}
    </div>
  </div>
</div>
