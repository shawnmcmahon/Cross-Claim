export type AwsRuntimeConfig = {
  apiGatewayEndpoint?: string;
  awsRegion?: string;
};

export function getAwsRuntimeConfig(): AwsRuntimeConfig {
  return {
    apiGatewayEndpoint: process.env.CHECK_USERNAME_API_URL,
    awsRegion: process.env.AWS_REGION,
  };
}
