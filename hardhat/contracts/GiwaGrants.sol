// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

type DojangAttesterId is bytes32;

interface IVerifier {
    function isVerified(address addr, DojangAttesterId attesterId) external view returns (bool);
}

contract GiwaGrants is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IVerifier public immutable verifier;
    DojangAttesterId public immutable attesterId;

    struct Project {
        address creator;
        string title;
        string description;
        uint256 totalFunding;
        uint256 uniqueDonors;
        bool isActive;
        mapping(address => uint256) donations;
        address[] donorList;
    }

    struct ProjectView {
        uint256 id;
        address creator;
        string title;
        string description;
        uint256 totalFunding;
        uint256 uniqueDonors;
        bool isActive;
    }

    uint256 public nextProjectId;
    mapping(uint256 => Project) public projects;
    
    // Total matching pool donated to the contract (e.g. by GIWA Foundation)
    uint256 public matchingPool;

    event ProjectCreated(uint256 indexed projectId, address indexed creator, string title);
    event DonationReceived(uint256 indexed projectId, address indexed donor, uint256 amount);
    event MatchingPoolFunded(uint256 amount);
    event MatchingDistributed();

    error NotVerified(address account);
    error InvalidProject(uint256 projectId);
    error ProjectInactive(uint256 projectId);
    error ZeroAmount();

    constructor(
        address verifier_,
        DojangAttesterId attesterId_
    ) Ownable(msg.sender) {
        require(verifier_ != address(0), "verifier is zero");
        verifier = IVerifier(verifier_);
        attesterId = attesterId_;
    }

    modifier onlyVerified() {
        if (!verifier.isVerified(msg.sender, attesterId)) {
            revert NotVerified(msg.sender);
        }
        _;
    }

    function createProject(string calldata title, string calldata description) external onlyVerified {
        uint256 projectId = nextProjectId++;
        Project storage proj = projects[projectId];
        proj.creator = msg.sender;
        proj.title = title;
        proj.description = description;
        proj.isActive = true;

        emit ProjectCreated(projectId, msg.sender, title);
    }

    function donate(uint256 projectId) external payable onlyVerified nonReentrant {
        if (msg.value == 0) revert ZeroAmount();
        if (projectId >= nextProjectId) revert InvalidProject(projectId);
        
        Project storage proj = projects[projectId];
        if (!proj.isActive) revert ProjectInactive(projectId);

        if (proj.donations[msg.sender] == 0) {
            proj.uniqueDonors++;
            proj.donorList.push(msg.sender);
        }

        proj.donations[msg.sender] += msg.value;
        proj.totalFunding += msg.value;

        // Immediately transfer the donation to the creator
        (bool success, ) = proj.creator.call{value: msg.value}("");
        require(success, "Transfer to creator failed");

        emit DonationReceived(projectId, msg.sender, msg.value);
    }

    function fundMatchingPool() external payable {
        if (msg.value == 0) revert ZeroAmount();
        matchingPool += msg.value;
        emit MatchingPoolFunded(msg.value);
    }

    // A simplified quadratic distribution for hackathon demo
    function distributeMatchingPool() external onlyOwner nonReentrant {
        require(matchingPool > 0, "No matching pool");
        
        uint256 totalSqrtSum = 0;
        uint256[] memory projectSqrts = new uint256[](nextProjectId);

        // First pass: calculate sum of sqrt(donations) for each project
        for (uint256 i = 0; i < nextProjectId; i++) {
            Project storage proj = projects[i];
            if (!proj.isActive) continue;

            uint256 projSqrtSum = 0;
            for (uint256 j = 0; j < proj.donorList.length; j++) {
                address donor = proj.donorList[j];
                uint256 amount = proj.donations[donor];
                projSqrtSum += sqrt(amount);
            }
            
            // Quadratic matching formula uses square of the sum of sqrts
            uint256 qfScore = projSqrtSum * projSqrtSum;
            projectSqrts[i] = qfScore;
            totalSqrtSum += qfScore;
        }

        if (totalSqrtSum == 0) return;

        // Second pass: distribute the matching pool proportionally
        uint256 currentPool = matchingPool;
        matchingPool = 0;

        for (uint256 i = 0; i < nextProjectId; i++) {
            if (projectSqrts[i] > 0) {
                uint256 matchAmount = (currentPool * projectSqrts[i]) / totalSqrtSum;
                if (matchAmount > 0) {
                    (bool success, ) = projects[i].creator.call{value: matchAmount}("");
                    require(success, "Matching transfer failed");
                }
            }
        }

        emit MatchingDistributed();
    }

    function getProject(uint256 projectId) external view returns (ProjectView memory) {
        if (projectId >= nextProjectId) revert InvalidProject(projectId);
        Project storage proj = projects[projectId];
        return ProjectView({
            id: projectId,
            creator: proj.creator,
            title: proj.title,
            description: proj.description,
            totalFunding: proj.totalFunding,
            uniqueDonors: proj.uniqueDonors,
            isActive: proj.isActive
        });
    }

    function getAllProjects() external view returns (ProjectView[] memory) {
        ProjectView[] memory allProjects = new ProjectView[](nextProjectId);
        for (uint256 i = 0; i < nextProjectId; i++) {
            Project storage proj = projects[i];
            allProjects[i] = ProjectView({
                id: i,
                creator: proj.creator,
                title: proj.title,
                description: proj.description,
                totalFunding: proj.totalFunding,
                uniqueDonors: proj.uniqueDonors,
                isActive: proj.isActive
            });
        }
        return allProjects;
    }

    // Helper to calculate square root
    function sqrt(uint256 y) internal pure returns (uint256 z) {
        if (y > 3) {
            z = y;
            uint256 x = y / 2 + 1;
            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }
}
