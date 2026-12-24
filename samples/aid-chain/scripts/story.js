// Plays the whole story on a chain inside this computer and prints it from the events, like a public diary.
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const eth = (n) => ethers.parseEther(String(n)), show = (x) => ethers.formatEther(x);
const [, helper, asha, babul] = await ethers.getSigners();
const names = new Map([[helper.address, "Helper"], [asha.address, "Asha"], [babul.address, "Babul"]]);
const aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump"], [eth(4), eth(6)]]);

await aid.connect(asha).donate({ value: eth(7) });
await aid.connect(babul).donate({ value: eth(3) });
await aid.connect(helper).showProof(ethers.id("receipt of the drilling firm"), "ipfs://well");
await aid.connect(asha).vote(true);
await networkHelpers.time.increase(3 * 86400);
await aid.next();
await aid.connect(helper).showProof(ethers.id("photo without a receipt"), "ipfs://pump");
await aid.connect(asha).vote(false);

const words = {
  Donated: (a) => `${names.get(a.from)} gives ${show(a.amount)}`,
  PaidOut: (a) => `step ${a.step + 1n}: ${show(a.amount)} go to the helper`,
  ProofShown: (a) => `step ${a.step + 1n}: helper shows ${a.where}, fingerprint ${a.proof.slice(0, 10)}`,
  Voted: (a) => `step ${a.step + 1n}: ${names.get(a.who)} says ${a.yes ? "yes" : "NO"} with weight ${show(a.weight)}`,
  Changed: (a) => `state is now ${["collecting", "running", "finished", "stopped"][Number(a.state)]}`,
};
for (const log of await aid.queryFilter("*")) console.log(`block ${log.blockNumber}  ${words[log.eventName](log.args)}`);
