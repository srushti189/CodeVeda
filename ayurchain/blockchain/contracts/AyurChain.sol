// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AyurChain {

    // ─── Structs ───────────────────────────────────────
    struct Stage {
        string stageName;
        string location;
        string handlerName;
        uint256 timestamp;
        bool verified;
    }

    struct Product {
        string productId;
        string productName;
        string batch;
        string expiry;
        string manufacturerId;
        string[] ingredients;
        string ayushCert;
        string gmpCert;
        string fssaiCert;
        uint256 trustScore;
        bool exists;
    }

    // ─── Storage ───────────────────────────────────────
    mapping(string => Product) private products;
    mapping(string => Stage[]) private productStages;
    mapping(address => bool) public authorizedManufacturers;
    address public admin;
    string[] public allProductIds;

    // ─── Events ────────────────────────────────────────
    event ProductRegistered(string productId, string productName, uint256 timestamp);
    event StageAdded(string productId, string stageName, uint256 timestamp);

    // ─── Constructor ───────────────────────────────────
    constructor() {
        admin = msg.sender;
        authorizedManufacturers[msg.sender] = true;
    }

    // ─── Modifiers ─────────────────────────────────────
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyManufacturer() {
        require(authorizedManufacturers[msg.sender], "Not authorized manufacturer");
        _;
    }

    // ─── Functions ─────────────────────────────────────

    function authorizeManufacturer(address mfr) public onlyAdmin {
        authorizedManufacturers[mfr] = true;
    }

    function registerProduct(
        string memory _productId,
        string memory _productName,
        string memory _batch,
        string memory _expiry,
        string memory _manufacturerId,
        string[] memory _ingredients,
        string memory _ayush,
        string memory _gmp,
        string memory _fssai
    ) public onlyManufacturer {
        require(!products[_productId].exists, "Product already exists");

        products[_productId] = Product({
            productId: _productId,
            productName: _productName,
            batch: _batch,
            expiry: _expiry,
            manufacturerId: _manufacturerId,
            ingredients: _ingredients,
            ayushCert: _ayush,
            gmpCert: _gmp,
            fssaiCert: _fssai,
            trustScore: 80,
            exists: true
        });

        allProductIds.push(_productId);
        emit ProductRegistered(_productId, _productName, block.timestamp);
    }

    function addStage(
        string memory _productId,
        string memory _stageName,
        string memory _location,
        string memory _handlerName
    ) public onlyManufacturer {
        require(products[_productId].exists, "Product not found");

        productStages[_productId].push(Stage({
            stageName: _stageName,
            location: _location,
            handlerName: _handlerName,
            timestamp: block.timestamp,
            verified: true
        }));

        emit StageAdded(_productId, _stageName, block.timestamp);
    }

    function getProduct(string memory _productId) public view returns (
        string memory name,
        string memory batch,
        string memory expiry,
        string memory manufacturerId,
        string[] memory ingredients,
        uint256 trustScore,
        bool exists
    ) {
        Product storage p = products[_productId];
        return (p.productName, p.batch, p.expiry, p.manufacturerId, p.ingredients, p.trustScore, p.exists);
    }

    function getStageCount(string memory _productId) public view returns (uint256) {
        return productStages[_productId].length;
    }

    function getStage(string memory _productId, uint256 index) public view returns (
        string memory stageName,
        string memory location,
        string memory handlerName,
        uint256 timestamp,
        bool verified
    ) {
        Stage storage s = productStages[_productId][index];
        return (s.stageName, s.location, s.handlerName, s.timestamp, s.verified);
    }

    function getCertifications(string memory _productId) public view returns (
        string memory ayush,
        string memory gmp,
        string memory fssai
    ) {
        Product storage p = products[_productId];
        return (p.ayushCert, p.gmpCert, p.fssaiCert);
    }

    function getAllProductIds() public view returns (string[] memory) {
        return allProductIds;
    }

    function getTotalProducts() public view returns (uint256) {
        return allProductIds.length;
    }
}