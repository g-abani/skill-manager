import { AzureChatOpenAI, AzureOpenAIEmbeddings } from "@langchain/openai";
import { env } from "process";

let _llm: AzureChatOpenAI | undefined;
let _slm: AzureChatOpenAI | undefined;

export function getLlm(): AzureChatOpenAI {
  if (!_llm) {
    _llm = new AzureChatOpenAI({
      azureOpenAIApiKey: env.AZURE_OPENAI_API_KEY,
      azureOpenAIEndpoint: env.AZURE_OPENAI_ENDPOINT,
      azureOpenAIApiDeploymentName: env.AZURE_OPENAI_DEPLOYMENT,
      azureOpenAIApiVersion: env.AZURE_OPENAI_API_VERSION,
      streaming: true,
    });
  }
  return _llm;
}

export function getSlm(): AzureChatOpenAI {
  if (!_slm) {
    _slm = new AzureChatOpenAI({
      azureOpenAIApiKey: env.AZURE_OPENAI_API_KEY,
      azureOpenAIEndpoint: env.AZURE_OPENAI_ENDPOINT,
      azureOpenAIApiDeploymentName: env.AZURE_OPENAI_DEPLOYMENT_MINI,
      azureOpenAIApiVersion: env.AZURE_OPENAI_API_VERSION,
      streaming: true,
    });
  }
  return _slm;
}

let _embeddings: AzureOpenAIEmbeddings | undefined;

export function getEmbeddings(): AzureOpenAIEmbeddings {
  if (!_embeddings) {
    const instanceName = env.AZURE_OPENAI_ENDPOINT
      ?.replace(/^https?:\/\//, "")
      .split(".")[0];
    _embeddings = new AzureOpenAIEmbeddings({
      azureOpenAIApiKey: env.AZURE_OPENAI_API_KEY,
      azureOpenAIApiInstanceName: instanceName,
      azureOpenAIApiDeploymentName: env.AZURE_OPENAI_EMBEDDING_DEPLOYMENT,
      azureOpenAIApiVersion: env.AZURE_OPENAI_API_VERSION,
    });
  }
  return _embeddings;
}
