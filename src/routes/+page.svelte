<script lang="ts">
    import data from "$data/cakes.json";
    import { Game, type CakeDef } from "$lib/game.svelte";
    import Icons from "$lib/icons.svelte";
    import Battle from "./battle.svelte";

    const game = new Game({
        cakes: data.cakes as CakeDef[],
        biomes: data.biomes,
    });

    $effect(() => {
        // one-time-ish: load save on first render
        game.load();
    });
    $effect(() => {
        game.save();
    });
</script>

<header class="bg-lime-100 p-4 border-b border-b-lime-500">
    <h1 class="text-3xl font-bold max-w-4xl mx-auto">Cakémon</h1>
</header>
{#if game.screen === "title"}
    <section class="pt-4 max-w-4xl mx-auto">
        <div>
            <button
                onclick={() => game.start()}
                class="bg-lime-500 px-4 py-2 rounded-full">New Game</button
            >
        </div>
    </section>
{:else if game.screen === "name"}
    <section class="pt-4 max-w-4xl mx-auto">
        <label class="mb-4 block"
            ><span class="block">Name</span><input
                bind:value={game.playerName}
                placeholder="Trainer"
                type="text"
                class="rounded-lg"
            /></label
        >
        <div>
            <button
                disabled={!game.playerName.trim()}
                onclick={() => game.setName(game.playerName)}
                class="bg-lime-500 px-4 py-2 rounded-full">Continue</button
            >
        </div>
    </section>
{:else if game.screen === "starter"}
    <section class="max-w-4xl mx-auto pt-4">
        <h2 class="text-2xl font-bold mb-4">Choose your starting cake</h2>
        <div class="grid">
            {#each Object.values(game.cakesById).filter((c) => c.tier === 1) as c}
                <button class="max-w-96" onclick={() => game.pickStarter(c.id)}>
                    <img
                        src={"/cakes/" + c.img}
                        alt={c.name}
                        class="rounded-lg"
                    />
                    <div>{c.name} — {c.element} — HP {12}</div>
                </button>
            {/each}
        </div>
    </section>
{:else if game.screen === "map"}
    <section class="max-w-4xl mx-auto pt-4 grid two">
        <div>
            <h2 class="text-2xl font-bold mb-4">Choose a biome</h2>
            <div class="flex gap-3">
                {#each Object.values(game.biomesById) as b}
                    <button
                        class="bg-lime-500 px-4 py-2 rounded-full min-w-40"
                        onclick={() => game.chooseBiome(b.id)}>{b.name}</button
                    >
                {/each}
            </div>
        </div>
        <aside>
            <strong>Party</strong>
            <ul>
                {#each game.party as p, i}
                    <li class="flex items-center gap-2">
                        {p.name} — {p.hp}/{p.maxHP}
                        {#if p.hp < p.maxHP}<button
                                onclick={() => game.useKitOn(i)}
                                ><Icons icon="kit" class="size-6" /></button
                            >{/if}{#if i > 0}<button
                                onclick={() => game.switchActive(i)}
                                ><Icons icon="promote" class="size-6" /></button
                            >{/if}
                    </li>
                {/each}
            </ul>
            <div class="flex items-center gap-2">
                <Icons icon="kit" class="size-6" />
                {game.kits}
            </div>
        </aside>
    </section>
{:else if game.screen === "battle"}
    <Battle {game} />
{:else if game.screen === "result"}
    <section class="max-w-4xl mx-auto pt-4">
        {#if game.lastBattleResult === "captured"}
            <p>Captured {game.lastCaptured?.name}!</p>
        {:else if game.lastBattleResult === "kit_gained"}
            <p>
                You already have a {game.lastCaptured?.name}! Gained a kit
                instead.
            </p>
        {:else if game.lastBattleResult === "fled"}
            <p>You got away safely from the {game.lastCaptured?.name}.</p>
        {:else if game.lastBattleResult === "defeated"}
            <p>Your cake has been vanquished.</p>
        {/if}
        <button
            class="bg-lime-500 px-4 py-2 rounded-full"
            onclick={() => game.backToMap()}>Back to map</button
        >
    </section>
{:else}
    <!-- gameover -->
    <section class="max-w-4xl mx-auto pt-4">
        <h2>Game Over</h2>
        <button
            class="bg-lime-500 px-4 py-2 rounded-full"
            onclick={() => game.reset()}>Restart</button
        >
    </section>
{/if}

<style>
    .two {
        grid-template-columns: 2fr 1fr;
        align-items: start;
    }
</style>
