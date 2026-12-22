# Deep space

A realistic, moving outer-space backdrop for Claude Code in the Claude desktop app. The sky gets more crowded as your usage goes up.

## What it does

- **Context fill crowds the sky.** It starts with stars and a small ringed planet, then adds moons, a blue world, a galaxy, a nebula, an asteroid belt, a supernova, satellites and space junk.
- **Your 5-hour limit grows a black hole.** It bends the starlight around it and pulls in nearby rocks.
- **A comet crosses** each time Claude finishes a turn.
- **A big bang clears the sky** when usage drops, such as after the conversation is compacted.
- **Click empty space** for a shooting star.
- **Watch the edges** for a few pixel-art visitors.

The area behind the conversation stays darker and calmer, so text is easy to read.

## Good to know

- The colors are dark only.
- The moving scene draws in the desktop app. The Claude phone app shows a still version.
- With Reduce Motion on, you get a still picture.

## Install

At the prompt of a terminal session:

```
/plugin install deep-space --marketplace 21mcam/claude-deep-space
```

Answer `y` to add the marketplace, then choose a scope. The user scope turns it on in every session.

From a shell:

```
claude plugin install deep-space --marketplace 21mcam/claude-deep-space
```

In the desktop app: click + next to the prompt box, then Plugins, then Add marketplace with `21mcam/claude-deep-space`, then Add plugin.

## License

[MIT](LICENSE). The exception is `hooks/make-colors.js` and `hooks/make-colors.d.ts`, a color helper that comes with Claude Code and is included unchanged. It isn't covered by this license.
