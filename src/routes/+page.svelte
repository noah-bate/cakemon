<script lang="ts">
    import data from "$data/cakes.json";
    import { Game, type CakeDef } from "$lib/game.svelte";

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

{#if game.screen === "title"}
    <section class="screen">
        <h1>Cakémon</h1>
        <button onclick={() => game.start()}>New Game</button>
    </section>
{:else if game.screen === "name"}
    <section class="screen">
        <label
            >Name <input
                bind:value={game.playerName}
                placeholder="Trainer"
            /></label
        >
        <button
            disabled={!game.playerName.trim()}
            onclick={() => game.setName(game.playerName)}>Continue</button
        >
    </section>
{:else if game.screen === "starter"}
    <section class="grid">
        {#each Object.values(game.cakesById).filter((c) => c.tier === 1) as c}
            <button class="card" onclick={() => game.pickStarter(c.id)}>
                <img src={"/cakes/" + c.img} alt={c.name} />
                <div>{c.name} — {c.element} — HP {10}</div>
            </button>
        {/each}
    </section>
{:else if game.screen === "map"}
    <section class="screen two">
        <div>
            <h2>Choose a biome</h2>
            <div class="grid">
                {#each Object.values(game.biomesById) as b}
                    <button class="card" onclick={() => game.chooseBiome(b.id)}
                        >{b.name}</button
                    >
                {/each}
            </div>
        </div>
        <aside>
            <strong>Party</strong>
            <ul>
                {#each game.party as p, i}
                    <li>{p.name} — {p.hp}/{p.maxHP}</li>
                {/each}
            </ul>
            <div>Kits: {game.kits}</div>
        </aside>
    </section>
{:else if game.screen === "battle"}
    <section class="battle">
        <div>
            {#if game.active}
                <img src={"/cakes/" + game.active.img} alt={game.active.name} />
                <div>
                    {game.active.name}
                    {game.active.hp}/{game.active.maxHP}
                </div>
                <button
                    onclick={() => game.playerAttack()}
                    disabled={!game.canFight}>Attack</button
                >
                <button
                    onclick={() => game.kits > 0 && game.useKitOn(0)}
                    disabled={game.kits === 0}>Use Kit ({game.kits})</button
                >
                {#if game.party.length > 1}
                    <details>
                        <summary>Switch</summary>
                        <ul>
                            {#each game.party.slice(1) as p, idx}
                                <li>
                                    <button
                                        onclick={() =>
                                            game.switchActive(idx + 1)}
                                        >{p.name}</button
                                    >
                                </li>
                            {/each}
                        </ul>
                    </details>
                {/if}
                <button class="ghost" onclick={() => game.runAway()}>Run</button
                >
            {/if}
        </div>

        <div>
            {#if game.wild}
                <img src={"/cakes/" + game.wild.img} alt={game.wild.name} />
                <div>{game.wild.name} {game.wild.hp}/{game.wild.maxHP}</div>
            {/if}
        </div>

        <pre class="log">{game.log.join("\n")}</pre>
    </section>
{:else if game.screen === "result"}
    <section class="screen">
        <p>{game.wild && game.wild.hp === 0 ? "Captured!" : "Close call."}</p>
        <button onclick={() => game.backToMap()}>Back to map</button>
    </section>
{:else}
    <!-- gameover -->
    <section class="screen">
        <h2>Game Over</h2>
        <button onclick={() => game.reset()}>Restart</button>
    </section>
{/if}

<style>
    .screen {
        display: grid;
        gap: 1rem;
        max-width: 900px;
        margin: auto;
        padding: 1rem;
    }
    .two {
        grid-template-columns: 2fr 1fr;
        align-items: start;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 0.75rem;
    }
    .card {
        padding: 0.75rem;
        border: 1px solid #ccc;
        border-radius: 0.5rem;
        background: #fff;
    }
    .battle {
        display: grid;
        gap: 1rem;
        grid-template-columns: 1fr 1fr;
        max-width: 1000px;
        margin: auto;
    }
    .log {
        grid-column: 1 / -1;
        background: #111;
        color: #eee;
        padding: 0.5rem;
        border-radius: 0.25rem;
        height: 140px;
        overflow: auto;
    }
    img {
        width: 100%;
        border-radius: 0.25rem;
    }
    .ghost {
        background: transparent;
        border: 1px dashed #aaa;
        padding: 0.5rem 0.75rem;
    }
</style>
