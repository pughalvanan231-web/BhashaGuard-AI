
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim

MODEL_NAME = "intfloat/multilingual-e5-small"

print("Loading multilingual embedding model...")

model = SentenceTransformer(
    MODEL_NAME,
    device="cpu"
)

texts = [
    "query: What is photosynthesis?",
    "query: ஒளிச்சேர்க்கை என்றால் என்ன?",
    "query: प्रकाश संश्लेषण क्या है?",
    "query: Photosynthesis na enna?"
]

embeddings = model.encode(
    texts,
    normalize_embeddings=True,
    convert_to_tensor=True
)

similarities = cos_sim(embeddings, embeddings)

print("\nEmbedding shape:", embeddings.shape)
print("\nSimilarity matrix:")

for i, text in enumerate(texts):
    print(f"\n{text}")
    for j in range(len(texts)):
        print(f"  vs {j + 1}: {similarities[i][j].item():.4f}")

print("\nEmbedding test completed.")
