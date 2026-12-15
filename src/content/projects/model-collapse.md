---
title: Model Collapse Investigation
year: 2026
status: Completed
category: AI & Machine Learning
tags: [Python, MLX, PyTorch, Hugging Face, Ollama]
github: https://github.com/Aaroche55/Model-Collapse-Investigation-FYP
---

My final-year project for my BSc in Software Engineering. It investigates _model collapse_ in super tiny language models (STLMs): when the share of synthetic training data stays the same, which ways of generating it do the most damage to a model.

## What's inside

- **A real-text corpus** of about 100 million tokens from 90,791 English Wikipedia articles.
- **Three synthetic data pipelines**, each producing about 12 million tokens from the same articles:
  - continuing articles with SmolLM, run locally in Ollama
  - paraphrasing with a fine-tuned T5-small model
  - back-translating English → French → English with Helsinki-NLP's Opus-MT models
- **Four training sets:** a real-only baseline, plus one 70:30 real-to-synthetic mix per method. Every mix uses the same real articles, so only the generation method differs.
- **An evaluation suite** measuring perplexity on held-out Wikipedia text, and diversity (type-token ratio, distinct-1 and distinct-2) and repetition across 20 fixed prompts.

## How it's built

- **Runs entirely on a Mac Mini M4** with 16 GB of memory, with no cloud GPUs or paid APIs. Each training run took 4–6 hours, and each generation pipeline 36–72 hours.
- **Models trained from scratch in MLX:** a GPT-style decoder (6 layers, 12 attention heads), trained for 5,000 steps with identical settings for every condition.
- **Reproducible pipelines.** Each one logs its source text, output and settings to JSONL, keeping real and synthetic text clearly separated. The same scripts work with any Ollama model, Opus-MT language pair or T5 paraphraser.

## Highlights

- **Quality matters more than quantity:** with the same 30% synthetic share, the generation method alone decided how far perplexity rose above the baseline, from +6.7% to +18.3%.
- **Paraphrasing was the safest method:** perplexity of 774 against the baseline's 726, and the lowest repetition of any model.
- **Back-translation caused the most collapse:** the highest perplexity (859), nearly double the baseline's repetition, and outputs that fell into repetitive loops.
- **SmolLM continuations** sat in between, at 844 perplexity.
- **Practical guidance:** a decision flowchart for choosing a synthetic data method on consumer hardware.
