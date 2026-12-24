// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// Donations that everybody can follow. The money goes out step by step,
/// and only when the donors agree that the step before was really done.
contract ClearAid is ReentrancyGuard {
    enum State { Collecting, Running, Finished, Stopped }

    struct Step { string title; uint256 amount; bytes32 proof; uint64 voteEnds; uint256 yes; uint256 no; }

    address public immutable helper;                  // who does the work
    uint256 public immutable goal;
    uint64 public immutable deadline;
    uint64 public constant VOTE_TIME = 3 days;

    State public state;
    uint256 public collected;
    uint256 public paidOut;
    uint256 public current;                           // the step we are at
    uint256 private leftWhenStopped;
    Step[] public steps;
    mapping(address => uint256) public given;
    mapping(uint256 => mapping(address => bool)) public voted;

    event Donated(address indexed from, uint256 amount);
    event ProofShown(uint256 indexed step, bytes32 proof, string where);
    event Voted(uint256 indexed step, address indexed who, bool yes, uint256 weight);
    event PaidOut(uint256 indexed step, uint256 amount);
    event Changed(State state);

    error WrongState(); error NotHelper(); error NotDonor(); error AlreadyVoted(); error TooEarly(); error TooLate(); error Empty(); error NotSent();

    constructor(address helper_, uint64 daysToCollect, string[] memory titles, uint256[] memory amounts) {
        require(titles.length == amounts.length && titles.length > 0 && titles.length <= 10, Empty());
        helper = helper_;
        deadline = uint64(block.timestamp) + daysToCollect * 1 days;
        uint256 sum;
        for (uint256 i; i < titles.length; ++i) {
            steps.push(Step(titles[i], amounts[i], 0, 0, 0, 0));
            sum += amounts[i];
        }
        goal = sum;
    }

    modifier inState(State s) { require(state == s, WrongState()); _; }

    function donate() external payable inState(State.Collecting) {
        require(block.timestamp < deadline, TooLate());
        uint256 take = msg.value > goal - collected ? goal - collected : msg.value;      // never more than the goal
        require(take > 0, Empty());
        given[msg.sender] += take;
        collected += take;
        emit Donated(msg.sender, take);
        if (collected == goal) { _to(State.Running); _pay(); }                           // the first step is paid in advance
        if (msg.value > take) _send(msg.sender, msg.value - take);
    }

    /// The helper shows what was done with the current step: fingerprint of the receipts and where to read them.
    function showProof(bytes32 proof, string calldata where) external inState(State.Running) {
        require(msg.sender == helper, NotHelper());
        Step storage s = steps[current];
        require(s.voteEnds == 0 && proof != 0, WrongState());
        s.proof = proof;
        s.voteEnds = uint64(block.timestamp) + VOTE_TIME;
        emit ProofShown(current, proof, where);
    }

    function vote(bool yes) external inState(State.Running) {
        uint256 weight = given[msg.sender];
        require(weight > 0, NotDonor());
        Step storage s = steps[current];
        require(s.voteEnds != 0, TooEarly());
        require(block.timestamp < s.voteEnds, TooLate());
        require(!voted[current][msg.sender], AlreadyVoted());
        voted[current][msg.sender] = true;
        if (yes) s.yes += weight; else s.no += weight;
        emit Voted(current, msg.sender, yes, weight);
    }

    /// Anybody may press this after the vote. Silence counts as consent.
    function next() external nonReentrant inState(State.Running) {
        Step storage s = steps[current];
        require(s.voteEnds != 0 && block.timestamp >= s.voteEnds, TooEarly());
        if (s.no > s.yes) return _stop();
        if (++current == steps.length) return _to(State.Finished);
        _pay();
    }

    /// Goal not reached in time, or the helper shows nothing for 60 days: everybody can stop it.
    function stop() external {
        bool missed = state == State.Collecting && block.timestamp >= deadline;
        bool silent = state == State.Running && steps[current].voteEnds == 0 && block.timestamp >= lastPaid + 60 days;
        require(missed || silent, TooEarly());
        _stop();
    }

    /// Each donor fetches his share of what is left.
    function refund() external nonReentrant inState(State.Stopped) {
        uint256 share = leftWhenStopped * given[msg.sender] / collected;
        require(share > 0, Empty());
        given[msg.sender] = 0;
        _send(msg.sender, share);
    }

    uint64 private lastPaid;
    function _pay() private {
        uint256 amount = steps[current].amount;
        paidOut += amount;
        lastPaid = uint64(block.timestamp);
        emit PaidOut(current, amount);
        _send(helper, amount);
    }
    function _stop() private { leftWhenStopped = address(this).balance; _to(State.Stopped); }
    function _to(State s) private { state = s; emit Changed(s); }
    function _send(address to, uint256 amount) private { (bool ok, ) = to.call{value: amount}(""); require(ok, NotSent()); }
}
