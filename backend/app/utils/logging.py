import logging
import re
import sys

# Patterns to mask sensitive API keys or credentials
SENSITIVE_PATTERNS = [
    (re.compile(r"AIza[0-9A-Za-z-_]{35}"), "AIza[MASKED]"),
    (re.compile(r"tvly-[0-9A-Za-z-_]{20,}"), "tvly-[MASKED]"),
    (re.compile(r"Bearer\s+[A-Za-z0-9\-_\.=]+", re.IGNORECASE), "Bearer [MASKED]"),
    (re.compile(r"key=([A-Za-z0-9\-_]{16,})", re.IGNORECASE), "key=[MASKED]"),
]


class MaskingFormatter(logging.Formatter):
    """Custom formatter that strips credentials and API keys from logs."""

    def format(self, record: logging.LogRecord) -> str:
        original = super().format(record)
        masked = original
        for pattern, replacement in SENSITIVE_PATTERNS:
            masked = pattern.sub(replacement, masked)
        return masked


def setup_logging(level: str = "INFO") -> logging.Logger:
    """Configure structured console logging for the TruthLens application."""
    root_logger = logging.getLogger("truthlens")
    root_logger.setLevel(getattr(logging, level.upper(), logging.INFO))

    # Avoid duplicate handlers if setup is called multiple times
    if not root_logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = MaskingFormatter(
            fmt="%(asctime)s [%(levelname)s] [%(name)s:%(lineno)d] %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
        handler.setFormatter(formatter)
        root_logger.addHandler(handler)

    return root_logger


logger = setup_logging()
