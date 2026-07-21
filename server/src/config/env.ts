import "dotenv/config";

const port = Number(process.env.PORT ?? 3000);

if (Number.isNaN(port)) {
  throw new Error("PORT must be a number");
}

export const env = {
  port,
};
