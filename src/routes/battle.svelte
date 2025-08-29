<script lang="ts">
    import type { Game } from "$lib/game.svelte";

    type Props = {
        game: Game;
    };
    let { game }: Props = $props();
</script>

<section class="battle pt-4">
    <div>
        {#if game.active}
            <img
                src={"/cakes/" + game.active.img}
                alt={game.active.name}
                class="rounded-2xl"
            />
            <div class="flex items-center justify-center my-2">
                {game.active.name}
                {game.active.hp}/{game.active.maxHP}
            </div>
            <button
                onclick={() => game.playerAttack()}
                disabled={!game.canFight}
                class="bg-lime-500 px-4 py-2 rounded-full">Attack</button
            >
            <button
                onclick={() => game.kits > 0 && game.useKitOn(0)}
                disabled={game.kits === 0}
                class="bg-lime-500 px-4 py-2 rounded-full"
                >Use Kit ({game.kits})</button
            >
            {#if game.party.length > 1}
                <details>
                    <summary>Switch</summary>
                    <ul>
                        {#each game.party.slice(1) as p, idx}
                            <li>
                                <button
                                    onclick={() => game.switchActive(idx + 1)}
                                    >{p.name}</button
                                >
                            </li>
                        {/each}
                    </ul>
                </details>
            {/if}
            <button
                class="bg-lime-500 px-4 py-2 rounded-full"
                onclick={() => game.runAway()}>Run</button
            >
        {/if}
    </div>

    <div>
        {#if game.wild}
            <img
                src={"/cakes/" + game.wild.img}
                alt={game.wild.name}
                class="rounded-2xl"
            />
            <div class="flex items-center justify-center my-2">
                {game.wild.name}
                {game.wild.hp}/{game.wild.maxHP}
            </div>
        {/if}
    </div>

    <pre class="log">{game.log.join("\n")}</pre>
</section>

<style>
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
</style>
