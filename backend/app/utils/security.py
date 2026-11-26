import ipaddress
import re
import socket
from urllib.parse import urlparse
import uuid

# Private IPv4 network ranges
PRIVATE_IPV4_NETWORKS = [
    ipaddress.ip_network("0.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("169.254.0.0/16"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("224.0.0.0/4"),
    ipaddress.ip_network("240.0.0.0/4"),
]

BLOCKED_HOSTNAMES = {
    "localhost",
    "loopback",
    "local",
    "broadcasthost",
    "0.0.0.0",
}


def is_safe_url(url: str) -> bool:
    """Validate that a URL uses http/https and does not resolve to private or internal addresses."""
    if not url or not isinstance(url, str):
        return False

    url = url.strip()
    try:
        parsed = urlparse(url)
    except Exception:
        return False

    if parsed.scheme.lower() not in ("http", "https"):
        return False

    hostname = parsed.hostname
    if not hostname:
        return False

    hostname = hostname.lower()

    if hostname in BLOCKED_HOSTNAMES:
        return False

    if (
        hostname.endswith(".local")
        or hostname.endswith(".internal")
        or hostname.endswith(".lan")
        or hostname.endswith(".home")
        or hostname.endswith(".test")
    ):
        return False

    # Check if host is an IP literal
    try:
        ip = ipaddress.ip_address(hostname)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            return False
        return True
    except ValueError:
        pass

    # Resolve hostname to check resolved IP
    try:
        resolved_ips = socket.getaddrinfo(hostname, None)
        for item in resolved_ips:
            ip_str = item[4][0]
            ip = ipaddress.ip_address(ip_str)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
                return False
    except Exception:
        # If DNS resolution fails, do not allow arbitrary access
        return False

    return True


def validate_session_id(session_id: str) -> bool:
    """Check if session_id matches safe alphanumeric/hyphen pattern."""
    if not session_id or not isinstance(session_id, str):
        return False
    if len(session_id) < 8 or len(session_id) > 128:
        return False
    return bool(re.match(r"^[a-zA-Z0-9_\-]+$", session_id))


def generate_session_id() -> str:
    """Generate a clean UUID4 session identifier."""
    return str(uuid.uuid4())


def sanitize_for_prompt(text: str, max_chars: int = 20000) -> str:
    """Sanitize user text input to mitigate prompt injection and remove malformed controls."""
    if not text:
        return ""

    # Truncate to maximum characters
    clean_text = text[:max_chars]

    # Neutralize control characters while preserving newlines and tabs
    clean_text = re.sub(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", "", clean_text)

    # Neutralize potential system instruction delimiters or prompt override tokens
    override_patterns = [
        r"(?i)<\s*system\s*>",
        r"(?i)<\s*/\s*system\s*>",
        r"(?i)\[\s*INST\s*\]",
        r"(?i)\[\s*/\s*INST\s*\]",
        r"(?i)<\|\s*im_start\s*\|>",
        r"(?i)<\|\s*im_end\s*\|>",
        r"(?i)ignore\s+(all\s+)?previous\s+instructions",
        r"(?i)disregard\s+(all\s+)?prior\s+instructions",
    ]

    for pat in override_patterns:
        clean_text = re.sub(pat, "[FILTERED_INSTRUCTION]", clean_text)

    return clean_text.strip()
