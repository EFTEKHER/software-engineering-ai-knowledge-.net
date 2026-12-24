import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const eth = (n) => ethers.parseEther(String(n));
const DAY = 86400, proof = ethers.id("receipts of the pump");

describe("ClearAid", () => {
  let helper, asha, babul, stranger, aid;

  beforeEach(async () => {
    [, helper, asha, babul, stranger] = await ethers.getSigners();
    aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump", "Train two people"], [eth(4), eth(4), eth(2)]]);
  });
  const full = async () => {
    await aid.connect(asha).donate({ value: eth(7) });
    await aid.connect(babul).donate({ value: eth(3) });
  };
  const inside = () => ethers.provider.getBalance(aid);

  it("pays the first step when the goal is reached", async () => {
    await aid.connect(asha).donate({ value: eth(7) });
    expect(await aid.paidOut()).to.equal(0);
    await expect(aid.connect(babul).donate({ value: eth(3) })).to.changeEtherBalance(ethers, helper, eth(4));
    expect(await inside()).to.equal(eth(6));
  });

  it("gives back what is more than the goal", async () => {
    await aid.connect(asha).donate({ value: eth(50) });
    expect(await aid.given(asha)).to.equal(eth(10));
    expect(await inside()).to.equal(eth(6));
  });

  it("goes through all steps and ends empty", async () => {
    await full();
    for (let i = 0; i < 3; i++) {
      await aid.connect(helper).showProof(proof, "ipfs://receipts");
      await aid.connect(asha).vote(true);
      await networkHelpers.time.increase(3 * DAY);
      await aid.next();
    }
    expect(await aid.state()).to.equal(2);
    expect(await inside()).to.equal(0);
    expect(await aid.paidOut()).to.equal(await aid.goal());
  });

  it("a no of the majority stops the money and shares the rest", async () => {
    await full();
    await aid.connect(helper).showProof(proof, "ipfs://strange-receipts");
    await aid.connect(asha).vote(false);
    await aid.connect(babul).vote(true);
    await networkHelpers.time.increase(3 * DAY);
    await aid.next();
    await expect(aid.connect(asha).refund()).to.changeEtherBalance(ethers, asha, eth("4.2"));
    await expect(aid.connect(babul).refund()).to.changeEtherBalance(ethers, babul, eth("1.8"));
    await expect(aid.connect(asha).refund()).to.be.revertedWithCustomError(aid, "Empty");
    expect(await inside()).to.equal(0);
  });

  it("goal missed: everybody gets everything back", async () => {
    await aid.connect(asha).donate({ value: eth(2) });
    await expect(aid.stop()).to.be.revertedWithCustomError(aid, "TooEarly");
    await networkHelpers.time.increase(31 * DAY);
    await aid.connect(stranger).stop();
    await expect(aid.connect(asha).refund()).to.changeEtherBalance(ethers, asha, eth(2));
  });

  it("a helper who falls silent can be stopped after 60 days", async () => {
    await full();
    await networkHelpers.time.increase(59 * DAY);
    await expect(aid.stop()).to.be.revertedWithCustomError(aid, "TooEarly");
    await networkHelpers.time.increase(2 * DAY);
    await aid.stop();
    expect(await aid.state()).to.equal(3);
  });

  it("refuses strangers, double votes and early steps", async () => {
    await full();
    await expect(aid.connect(asha).vote(true)).to.be.revertedWithCustomError(aid, "TooEarly");
    await expect(aid.connect(asha).showProof(proof, "x")).to.be.revertedWithCustomError(aid, "NotHelper");
    await aid.connect(helper).showProof(proof, "ipfs://receipts");
    await expect(aid.connect(stranger).vote(true)).to.be.revertedWithCustomError(aid, "NotDonor");
    await aid.connect(asha).vote(true);
    await expect(aid.connect(asha).vote(false)).to.be.revertedWithCustomError(aid, "AlreadyVoted");
    await expect(aid.next()).to.be.revertedWithCustomError(aid, "TooEarly");
  });
});
