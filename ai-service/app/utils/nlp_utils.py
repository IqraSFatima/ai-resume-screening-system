import re
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# ─── Initialize NLP Resources ───────────────
# Download required NLTK data (runs once, then cached)
def ensure_nltk_data():
    """Download NLTK data if not already present"""
    resources = [
        'punkt', 'punkt_tab', 'stopwords', 'wordnet', 'omw-1.4'
    ]
    for resource in resources:
        try:
            nltk.data.find(f'tokenizers/{resource}' if 'punkt' in resource else f'corpora/{resource}')
        except LookupError:
            nltk.download(resource, quiet=True)

ensure_nltk_data()

# Initialize lemmatizer and stopwords
lemmatizer = WordNetLemmatizer()
STOP_WORDS = set(stopwords.words('english'))

# Add domain-specific stopwords that aren't useful for matching
CUSTOM_STOPWORDS = {
    'also', 'would', 'could', 'should', 'able', 'like',
    'well', 'back', 'even', 'still', 'way', 'take',
    'come', 'make', 'know', 'get', 'go', 'see',
    'look', 'use', 'find', 'give', 'tell', 'think',
    'say', 'said', 'one', 'two', 'three', 'new',
    'old', 'good', 'great', 'first', 'last', 'long',
    'high', 'small', 'large', 'next', 'early', 'young',
    'important', 'public', 'bad', 'same'
}
STOP_WORDS = STOP_WORDS.union(CUSTOM_STOPWORDS)


def clean_text(text: str) -> str:
    """Clean and normalize raw text"""
    if not text:
        return ""

    # Remove URLs
    text = re.sub(r'http\S+|www\S+', '', text)
    # Remove email addresses (keep the skill context around them)
    text = re.sub(r'\S+@\S+', '', text)
    # Remove phone numbers
    text = re.sub(r'\b\d{10,}\b', '', text)
    # Remove special characters but keep useful ones
    text = re.sub(r'[^\w\s\.\,\-\+\#\/\@\(\)]', ' ', text)
    # Collapse whitespace
    text = re.sub(r'\s+', ' ', text)

    return text.strip()


def tokenize_text(text: str) -> list:
    """Tokenize text into words using NLTK"""
    try:
        tokens = word_tokenize(text.lower())
    except Exception:
        # Fallback to simple split if NLTK fails
        tokens = text.lower().split()

    return tokens


def remove_stopwords(tokens: list) -> list:
    """Remove stopwords from token list"""
    return [
        token for token in tokens
        if token not in STOP_WORDS and len(token) > 1
    ]


def lemmatize_tokens(tokens: list) -> list:
    """Lemmatize tokens to their base form"""
    return [lemmatizer.lemmatize(token) for token in tokens]


def preprocess_text(text: str) -> str:
    """Full preprocessing pipeline: clean → tokenize → remove stopwords → lemmatize → join"""
    cleaned = clean_text(text)
    tokens = tokenize_text(cleaned)
    filtered = remove_stopwords(tokens)
    lemmatized = lemmatize_tokens(filtered)
    return ' '.join(lemmatized)


def extract_ngrams(text: str, n: int = 2) -> list:
    """Extract n-grams from text (useful for multi-word skills)"""
    tokens = text.lower().split()
    ngrams = []
    for i in range(len(tokens) - n + 1):
        ngram = ' '.join(tokens[i:i + n])
        ngrams.append(ngram)
    return ngrams