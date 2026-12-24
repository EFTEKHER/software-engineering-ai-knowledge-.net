// npx hardhat node   and in a second window:   npx hardhat run scripts/deploy.js --network localhost
import { writeFile } from "node:fs/promises";
import { artifacts, network } from "hardhat";

const { ethers } = await network.getOrCreate();
const [, helper, asha] = await ethers.getSigners();
const eth = (n) => ethers.parseEther(String(n));
const aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump", "Train two people"], [eth(4), eth(4), eth(2)]]);
await (await aid.connect(asha).donate({ value: eth(6) })).wait();
const { abi } = await artifacts.readArtifact("ClearAid");
await writeFile("web/contract.json", JSON.stringify({ address: await aid.getAddress(), abi }));
console.log("ClearAid lives, web/contract.json is written");
