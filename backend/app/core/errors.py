class ProviderError(RuntimeError):
    """A configured upstream provider returned an invalid or failed response."""


class ProviderNotConfiguredError(ProviderError):
    """The requested capability has no configured provider."""


class CapabilityUnavailableError(RuntimeError):
    """No trustworthy supplier is configured for a product capability."""
