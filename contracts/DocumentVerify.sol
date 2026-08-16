// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DocumentVerify {

    mapping(bytes32 => address) public documentOwner;
    mapping(bytes32 => uint256) public timestamp;

    function storeHash(bytes32 hash) public {
        require(documentOwner[hash] == address(0), "Already exists");

        documentOwner[hash] = msg.sender;
        timestamp[hash] = block.timestamp;
    }

    function verifyHash(bytes32 hash) public view returns (
        bool exists,
        address owner,
        uint256 time
    ) {
        if (documentOwner[hash] != address(0)) {
            return (true, documentOwner[hash], timestamp[hash]);
        } else {
            return (false, address(0), 0);
        }
    }
}