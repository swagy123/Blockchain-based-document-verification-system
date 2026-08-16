from flask import Flask, request, jsonify
from web3 import Web3
import hashlib, json, os

app = Flask(__name__)

# Connect to Hardhat local blockchain
w3 = Web3(Web3.HTTPProvider("http://127.0.0.1:8545"))

assert w3.is_connected(), "Blockchain not connected"

# Contract details
CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"

ABI_PATH = os.path.join(
    "..",
    "artifacts",
    "contracts",
    "DocumentVerify.sol",
    "DocumentVerify.json"
)

with open(ABI_PATH) as f:
    abi = json.load(f)["abi"]

contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=abi)

account = w3.eth.accounts[0]

def generate_hash(file):
    return hashlib.sha256(file.read()).hexdigest()

@app.route("/upload", methods=["POST"])
def upload():
    file = request.files["file"]
    file_hash = generate_hash(file)

    tx = contract.functions.storeHash(file_hash).transact({
        "from": account
    })
    w3.eth.wait_for_transaction_receipt(tx)

    return jsonify({
        "message": "Hash stored on blockchain",
        "hash": file_hash
    })

@app.route("/verify", methods=["POST"])
def verify():
    file_hash = request.json["hash"]
    result = contract.functions.verifyHash(file_hash).call()
    return jsonify({"valid": result})

if __name__ == "__main__":
    app.run(debug=True)
