import { Context } from "hono";

export const isAdmin = (context: Context, key?: string) => {
  return key && key === context.env.ADMIN_KEY;
};
