import { config as loadEnv } from 'dotenv';
import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';

loadEnv({ path: new URL('../.env', import.meta.url).pathname });

const region = process.env.AWS_REGION || 'eu-west-1';
const modelId =
  process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0';

const client = new BedrockRuntimeClient({ region });

const prompt =
  process.env.BEDROCK_TEST_PROMPT ||
  'Resume en dos frases el estado del expediente de subvenciones 2024-33.';

const body = {
  anthropic_version: 'bedrock-2023-05-31',
  max_tokens: 220,
  temperature: 0.2,
  messages: [
    {
      role: 'user',
      content: prompt,
    },
  ],
};

async function run() {
  console.log(`Probando Bedrock en region=${region} modelId=${modelId}`);

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(body),
  });

  const response = await client.send(command);
  const raw = new TextDecoder().decode(response.body);
  const parsed = JSON.parse(raw);
  const text = parsed?.content?.[0]?.text ?? '[Sin texto devuelto]';

  console.log('---RESPUESTA---');
  console.log(text);
}

run().catch((error) => {
  console.error('Error Bedrock test:', error?.name || error);
  console.error(String(error?.message || error));
  process.exit(1);
});
