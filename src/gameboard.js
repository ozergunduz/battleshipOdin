export class Gameboard {
  constructor() {
    this.ships = [];
    this.missedAttacks = [];
    this.hitAttacks = [];
  }

  placeShip(ship, coordinates) {
    this.ships.push({
      ship: ship,
      coordinates: coordinates,
    });
  }

  receiveAttack(index) {
    // block repeated attacks
    if (this.hasBeenAttacked(index)) {
      return;
    }

    // check ships
    for (let i = 0; i < this.ships.length; i++) {
      const shipData = this.ships[i];

      if (shipData.coordinates.includes(index)) {
        shipData.ship.hit();
        this.hitAttacks.push(index);
        return;
      }
    }

    // if no ship was hit, it's a miss
    this.missedAttacks.push(index);
  }

  hasBeenAttacked(index) {
    return this.missedAttacks.includes(index) || this.hitAttacks.includes(index);
  }

  allShipsSunk() {
    if (this.ships.length === 0) return false; // no ships placed
    return this.ships.every((shipData) => shipData.ship.isSunk());
  }

  // ----------------------------
  // AUTO-PLACE (10x10: 0..99)
  // ----------------------------

  getAllOccupiedCells() {
    return this.ships.flatMap((shipData) => shipData.coordinates);
  }

  canPlaceAt(coordinates) {
    // within bounds
    const inBounds = coordinates.every((c) => c >= 0 && c <= 99);
    if (!inBounds) return false;

    // no overlap
    const occupied = new Set(this.getAllOccupiedCells());
    const overlaps = coordinates.some((c) => occupied.has(c));
    if (overlaps) return false;

    return true;
  }

  buildCoordinates(start, length, direction) {
    const coords = [];

    if (direction === "H") {
      // must stay in the same row
      const row = Math.floor(start / 10);
      const end = start + (length - 1);
      if (Math.floor(end / 10) !== row) return null;

      for (let i = 0; i < length; i++) coords.push(start + i);
      return coords;
    }

    if (direction === "V") {
      const end = start + 10 * (length - 1);
      if (end > 99) return null;

      for (let i = 0; i < length; i++) coords.push(start + 10 * i);
      return coords;
    }

    return null;
  }

  buildLineCoordinates(start, end) {
    const startRow = Math.floor(start / 10);
    const startCol = start % 10;
    const endRow = Math.floor(end / 10);
    const endCol = end % 10;

    //must be in the same row or column
    const sameRow = startRow === endRow;
    const sameCol = startCol === endCol;
    if (!sameRow && !sameCol) return null;

    const step = sameRow ? (endCol > startCol ? 1 : -1) : (endRow > startRow ? 10 : -10);

    const coords = [];
    for (let i = start; ; i += step) {
      coords.push(i);
      if (i === end) break;
    }
    return coords;
  }

  placeShipRandomly(ship) {
    const length = ship.length; // Ship must have .length
    const directions = ["H", "V"];

    while (true) {
      const start = Math.floor(Math.random() * 100);
      const dir = directions[Math.floor(Math.random() * directions.length)];

      const coords = this.buildCoordinates(start, length, dir);
      if (!coords) continue;

      if (this.canPlaceAt(coords)) {
        this.placeShip(ship, coords);
        return coords; // helpful for debugging
      }
    }
  }

  placeShipsRandomly(ships) {
    ships.forEach((ship) => this.placeShipRandomly(ship));
  }
}