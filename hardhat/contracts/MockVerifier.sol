// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./GiwaGrants.sol";

contract MockVerifier is IVerifier {
    // Always returns true for the demo so any wallet can bypass the KYC check
    function isVerified(address /*addr*/, DojangAttesterId /*attesterId*/) external pure override returns (bool) {
        return true;
    }
}
