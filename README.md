web-based cryptography application that demonstrates the principles of classical encryption through the Caesar Cipher. Designed with a clean blueprint-inspired interface, it enables users to encrypt and decrypt text using a customizable shift value while showcasing the complete Input–Process–Output (IPO) workflow.

Key Features
Alphabet and Number Encryption
Encrypts and decrypts uppercase letters (A–Z) within the 26-letter alphabet.
Supports lowercase letters (a–z) using independent rotational logic.
Rotates numeric characters (0–9) within the decimal digit range.
Leaves spaces, punctuation, and special symbols unchanged to preserve formatting.
Secure In-Memory Processing

All encryption and decryption operations are performed in memory. User input, generated output, and shift values are never written to a database, cached, or stored, ensuring a privacy-focused workflow.

API Ready

Built with FastAPI and configured with CORS support, allowing secure communication between the frontend and trusted client applications.
