type ConvexHandler<TArgs, TResult> = (ctx: unknown, args: TArgs) => TResult | Promise<TResult>;

type ConvexConfig<TArgs, TResult> = {
  args: Record<string, unknown>;
  handler: ConvexHandler<TArgs, TResult>;
};

function passthrough<TArgs, TResult>(config: ConvexConfig<TArgs, TResult>) {
  return config;
}

export const query = passthrough;
export const mutation = passthrough;
export const internalQuery = passthrough;
export const internalMutation = passthrough;


