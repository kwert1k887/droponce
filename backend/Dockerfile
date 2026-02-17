FROM oven/bun:1 AS base
WORKDIR /app

COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile --production

COPY . .

RUN mkdir -p uploads && touch uploads/.gitkeep

EXPOSE 3001

CMD ["bun", "run", "src/index.ts"]