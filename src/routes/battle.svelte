<script lang="ts">
    import type { Game } from "$lib/game.svelte";

    type Props = {
        game: Game;
    };
    let { game }: Props = $props();
</script>

<section class="grid grid-cols-2 gap-4 max-w-4xl mx-auto pt-4">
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
                ({game.active.element})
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
            <button
                class="bg-lime-500 px-4 py-2 rounded-full"
                onclick={() => game.runAway()}>Run</button
            >
            {#if game.party.length > 1}
                <details>
                    <summary>Switch</summary>
                    <ul>
                        {#each game.party.slice(1) as p, idx}
                            <li>
                                <button
                                    class="bg-lime-300 px-3 py-1.5 rounded-xl"
                                    onclick={() => game.switchActive(idx + 1)}
                                    >{p.name}</button
                                >
                            </li>
                        {/each}
                    </ul>
                </details>
            {/if}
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
                ({game.wild.element})
            </div>
        {/if}
    </div>

    <pre
        class="bg-gray-900 text-white rounded-lg overflow-auto py-2 px-3 h-72 col-span-2">{game.log.join(
            "\n",
        )}</pre>
</section>
