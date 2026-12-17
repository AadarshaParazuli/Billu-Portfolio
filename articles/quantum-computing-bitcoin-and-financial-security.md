---
title: "Quantum Computing: Bitcoin Is Not the Only Thing at Risk"
author: "Aadarsha Upadhayaya"
category: "Technology / Financial Markets"
description: "A Bitcoin wallet and a bank payment depend on different systems of trust. Both face a long migration as quantum computing changes the security of digital signatures."
date: "2026-12-17"
image: "assets/articles/quantum-computing-bitcoin-and-financial-security.png"
alt: "A lime padlock encircled by fine intersecting orbits on dark olive."
published: true
---

A bank receives an instruction to transfer money. The message carries a valid digital signature. So does a Bitcoin transaction moving funds to a new address. In each case, software can check the signature before accepting the instruction.

Now suppose someone other than the rightful signer could produce a signature that passed exactly the same check. Who would notice? Who could stop the transfer? Who would have the authority to change the rules?

Those questions explain why the quantum computing debate belongs in a much wider financial discussion. Bitcoin makes the problem visible because its ledger is public. A bank can have a similar dependency buried inside a payment system that its customers never see.

## What a quantum computer changes

A classical computer stores information in bits, each with a value of zero or one. A quantum computer uses qubits. Before measurement, a qubit can be in a superposition of states. Qubits can also be entangled, so the state of a group can have properties that cannot be described by considering each qubit independently.

The important idea is interference. In a carefully designed computation, some possible outcomes reinforce each other while others cancel out. Measurement still produces a limited result. Getting a useful answer requires an algorithm that exploits the structure of a particular problem. [NIST’s introduction to quantum computing](https://www.nist.gov/quantum-information-science/quantum-computing-explained) explains why that distinction matters.

In the 1990s, mathematician Peter Shor showed that a sufficiently capable quantum computer could efficiently solve two mathematical problems central to public-key cryptography. One is factoring large integers, which underpins RSA security. The other is computing discrete logarithms, a problem whose elliptic-curve form protects widely used digital signatures and key exchanges. [Shor’s paper appeared in the SIAM Journal on Computing](https://doi.org/10.1137/S0097539795293172).

There is a substantial engineering gap between that mathematical result and a machine able to exploit it against real financial systems. A long computation must survive errors in the hardware. A headline about the number of physical qubits tells us little on its own about the reliable work a machine can complete. No publicly demonstrated quantum computer can break Bitcoin signatures or modern banking cryptography at scale today.

## Bitcoin has several security mechanisms

Consider the difference between authorizing a payment and recording it in a chain of blocks.

Bitcoin uses digital signatures to satisfy common spending conditions. Many transactions use ECDSA. Taproot introduced support for [Schnorr signatures](https://bips.dev/340/). Both use the same elliptic curve, secp256k1. In a future where a quantum computer could solve the relevant mathematical problem, a visible public key could put the corresponding private key at risk. That could allow a forged signature.

How long a key is visible depends on the type of output. Some older outputs contain a public key directly. A [Taproot output](https://bips.dev/341/) also makes an output public key visible from the start. A common alternative, pay-to-public-key-hash, initially records a hash of a key. The public key is disclosed when the owner spends the output. Reusing a key already disclosed in an earlier transaction changes the exposure of any remaining funds protected by it. The [Bitcoin developer guide](https://developer.bitcoin.org/devguide/transactions.html) illustrates how these transactions work.

Hashing serves other purposes. Bitcoin miners repeatedly hash block headers using SHA-256 twice as part of proof of work. [The block header specification](https://developer.bitcoin.org/reference/block_chain.html) describes this process. Shor’s algorithm does not provide the same shortcut against SHA-256. A breakthrough affecting signatures would therefore have different consequences from one affecting mining. Forging a payment signature would not, by itself, rewrite the blockchain’s history.

## The bank has two clocks to watch

When a customer connects to a bank, cryptography helps authenticate the service and establish keys for an encrypted connection. Within the financial system, digital certificates and signatures can identify counterparties and help detect changes to payment instructions. A bank may also rely on signatures to verify software updates across its infrastructure.

One clock measures how long those mechanisms will take to replace. The other measures how long the information they protect must stay confidential.

A payment instruction might be useful to a criminal for minutes. An identity document, corporate financing agreement or government record could retain its value for decades. Someone can collect encrypted traffic today and store it in the hope of decrypting it later if the key establishment method becomes vulnerable. This is the [harvest-now-decrypt-later risk](https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography). Changing systems in the future cannot recall copies that have already been collected.

## What an upgrade actually involves

In 2024, [NIST finalized three post-quantum standards](https://csrc.nist.gov/News/2024/postquantum-cryptography-fips-approved/). ML-KEM, specified in FIPS 203, helps two parties establish a shared secret. ML-DSA and SLH-DSA, specified in FIPS 204 and 205, provide digital signatures. They run on conventional computers and are designed to resist known attacks from both classical and quantum machines.

A practical example comes from [Project Leap at the Bank for International Settlements](https://www.bis.org/publications/project-leap-phase-2-quantum-proofing-payment-systems). In its second phase, the partners tested post-quantum signatures for liquidity transfers in an operational payment system. Several components needed changes, and performance varied across algorithms. A bank can set an internal deadline, yet a payment still has to reach a counterparty whose systems can read and verify it.

Bitcoin faces a different coordination problem. Developers can propose new spending conditions. Participants decide which rules to enforce, wallet providers need to support them, and owners may need to move funds. Lost keys complicate any migration. [BIP 360](https://bips.dev/360/) illustrates the debate over reducing prolonged public-key exposure. It is a draft proposal with a limited scope.

The most useful question for a financial institution today is surprisingly ordinary. Can it identify every place where a vulnerable algorithm is used, who controls it and how long a replacement would take to test?

For a decentralized network, the equally important question is how people could move to safer rules while they still have time to choose. Neither question needs a prediction about the date a powerful quantum computer will arrive. Both give people useful work to do now.
