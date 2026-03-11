import { Gameboard } from "./gameboard.js";

export class Player {
    constructor (isComputer = false) {
        this.gameboard = new Gameboard();
        this.isComputer = isComputer;
    }

    attack(enemyBoard, index) {
        enemyBoard.receiveAttack(index);
    }
    randomAttack(enemyBoard) {
        let index;
        do {
            index = Math.floor(Math.random() * 100);
        } while (enemyBoard.hasBeenAttacked(index));
        enemyBoard.receiveAttack(index);
        return index;
    }   
}