// HuggingFace Crawler
// Fetches popular models and datasets from HuggingFace

import axios from 'axios';
import { upsertResource } from '../database';

interface HFModel {
  id: string;
  author: string;
  modelId: string;
  lastModified: string;
  private: boolean;
  downloads: number;
  likes: number;
  tags: string[];
  pipeline_tag?: string;
  library_name?: string;
  created_at?: string;
}

interface HFDataset {
  id: string;
  author: string;
  lastModified: string;
  private: boolean;
  downloads: number;
  likes: number;
  tags: string[];
  created_at?: string;
}

const HF_API = 'https://huggingface.co/api';

async function fetchHuggingFaceModels(limit = 30): Promise<any[]> {
  try {
    // Fetch popular models
    const response = await axios.get(`${HF_API}/models?sort=downloads&direction=-1&limit=${limit}`, {
      timeout: 30000,
      headers: { 'User-Agent': 'AI-Ecosystem-Crawler' }
    });
    
    const models = response.data as HFModel[];
    
    return models.map(model => {
      // Determine category
      let category = 'AI Models';
      let subCategory = 'Other';
      
      if (model.pipeline_tag === 'text-generation' || model.pipeline_tag === 'causal-lm') {
        subCategory = 'LLM';
      } else if (model.pipeline_tag === 'text-to-image') {
        subCategory = 'Image Generation';
      } else if (model.pipeline_tag === 'automatic-speech-recognition') {
        subCategory = 'Speech';
      } else if (model.pipeline_tag === 'feature-extraction') {
        subCategory = 'Embedding';
      }
      
      return {
        name: model.modelId,
        description: `HuggingFace model: ${model.modelId}. ${model.pipeline_tag || 'Various capabilities'}. Downloads: ${model.downloads.toLocaleString()}`,
        stars: model.likes,
        downloads: model.downloads,
        language: model.library_name || null,
        url: `https://huggingface.co/${model.modelId}`,
        topics: model.tags.slice(0, 10),
        pipeline_tag: model.pipeline_tag,
        last_modified: model.lastModified,
        created_at: model.created_at || model.lastModified
      };
    });
  } catch (error) {
    console.error('HuggingFace models API error:', error);
    return [];
  }
}

async function fetchHuggingFaceDatasets(limit = 20): Promise<any[]> {
  try {
    const response = await axios.get(`${HF_API}/datasets?sort=downloads&direction=-1&limit=${limit}`, {
      timeout: 30000,
      headers: { 'User-Agent': 'AI-Ecosystem-Crawler' }
    });
    
    const datasets = response.data as HFDataset[];
    
    return datasets.map(ds => ({
      name: ds.id,
      description: `HuggingFace dataset: ${ds.id}. Downloads: ${ds.downloads.toLocaleString()}`,
      stars: ds.likes,
      downloads: ds.downloads,
      url: `https://huggingface.co/datasets/${ds.id}`,
      topics: ds.tags.slice(0, 10),
      last_modified: ds.lastModified,
      created_at: ds.created_at || ds.lastModified
    }));
  } catch (error) {
    console.error('HuggingFace datasets API error:', error);
    return [];
  }
}

export async function crawlHuggingFace(): Promise<{ added: number; updated: number; errors: string[] }> {
  const result = { added: 0, updated: 0, errors: [] as string[] };
  
  try {
    // Crawl models
    console.log('Crawling HuggingFace models...');
    const models = await fetchHuggingFaceModels(30);
    console.log(`Found ${models.length} models`);
    
    for (const model of models) {
      try {
        const slug = model.name.split('/').pop() || model.name;
        
        upsertResource({
          id: `hf-model-${model.name.replace('/', '-')}`,
          slug: slug,
          type: 'model',
          title: model.name,
          short_description: model.description.substring(0, 200),
          full_description: model.description,
          logo_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${slug}`,
          category: 'AI Models',
          sub_category: 'HuggingFace',
          tags: JSON.stringify(model.topics),
          auto_tags: JSON.stringify(['HuggingFace', 'Model']),
          github_url: null,
          website_url: model.url,
          documentation_url: null,
          demo_url: null,
          stars: model.stars,
          forks: 0,
          watchers: 0,
          issues: 0,
          license: null,
          primary_language: model.language,
          platforms: JSON.stringify(['api', 'web']),
          deployment_methods: JSON.stringify(['api', 'docker']),
          pricing_model: 'open_source',
          trending_score: model.downloads / 100000,
          trending_weekly: model.downloads / 100000,
          trending_monthly: model.downloads / 100000,
          trending_rank: null,
          last_commit_at: model.last_modified,
          last_release_at: null,
          last_activity_at: model.last_modified,
          created_at: model.created_at || model.last_modified || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          source: 'huggingface',
          source_id: model.name,
          is_featured: 0,
          is_verified: 0,
          is_deprecated: 0,
          is_hidden: 0
        });
        
        result.added++;
      } catch (err) {
        result.errors.push(`Failed to insert model ${model.name}: ${err}`);
      }
    }
    
    // Crawl datasets
    console.log('Crawling HuggingFace datasets...');
    const datasets = await fetchHuggingFaceDatasets(20);
    console.log(`Found ${datasets.length} datasets`);
    
    for (const ds of datasets) {
      try {
        const slug = ds.name.split('/').pop() || ds.name;
        
        upsertResource({
          id: `hf-dataset-${ds.name.replace('/', '-')}`,
          slug: slug,
          type: 'dataset',
          title: ds.name,
          short_description: ds.description.substring(0, 200),
          full_description: ds.description,
          logo_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${slug}`,
          category: 'Learning & Research',
          sub_category: 'Datasets',
          tags: JSON.stringify(ds.topics),
          auto_tags: JSON.stringify(['HuggingFace', 'Dataset']),
          github_url: null,
          website_url: ds.url,
          documentation_url: null,
          demo_url: null,
          stars: ds.stars,
          forks: 0,
          watchers: 0,
          issues: 0,
          license: null,
          primary_language: null,
          platforms: JSON.stringify(['api']),
          deployment_methods: JSON.stringify([]),
          pricing_model: 'open_source',
          trending_score: ds.downloads / 100000,
          trending_weekly: ds.downloads / 100000,
          trending_monthly: ds.downloads / 100000,
          trending_rank: null,
          last_commit_at: ds.last_modified,
          last_release_at: null,
          last_activity_at: ds.last_modified,
          created_at: ds.created_at || ds.last_modified || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          source: 'huggingface',
          source_id: ds.name,
          is_featured: 0,
          is_verified: 0,
          is_deprecated: 0,
          is_hidden: 0
        });
        
        result.added++;
      } catch (err) {
        result.errors.push(`Failed to insert dataset ${ds.name}: ${err}`);
      }
    }
    
    console.log(`HuggingFace crawl complete: ${result.added} added`);
  } catch (error) {
    result.errors.push(`HuggingFace crawl failed: ${error}`);
  }
  
  return result;
}