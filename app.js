const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'yourpassword',
    database: 'retail_store'
  });

  await connection.query(`
    CREATE TABLE Suppliers (
      SupplierID INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName VARCHAR(100),
      ContactNumber VARCHAR(20)
    )
  `);

  await connection.query(`
    CREATE TABLE Products (
      ProductID INT AUTO_INCREMENT PRIMARY KEY,
      ProductName VARCHAR(100),
      Price DECIMAL(10,2),
      StockQuantity INT,
      SupplierID INT,
      FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
    )
  `);

  await connection.query(`
    CREATE TABLE Sales (
      SaleID INT AUTO_INCREMENT PRIMARY KEY,
      ProductID INT,
      QuantitySold INT,
      SaleDate DATE,
      FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
    )
  `);

  await connection.query(`ALTER TABLE Products ADD Category VARCHAR(50)`);

  await connection.query(`ALTER TABLE Products DROP COLUMN Category`);

  await connection.query(`ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)`);

  await connection.query(`ALTER TABLE Products MODIFY ProductName VARCHAR(100) NOT NULL`);

  await connection.query(`
    INSERT INTO Suppliers (SupplierName, ContactNumber)
    VALUES ('FreshFoods', '01001234567')
  `);

  await connection.query(`
    INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
    VALUES
      ('Milk', 15.00, 50, (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods')),
      ('Bread', 10.00, 30, (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods')),
      ('Eggs', 20.00, 40, (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'))
  `);

  await connection.query(`
    INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
    VALUES ((SELECT ProductID FROM Products WHERE ProductName = 'Milk'), 2, '2025-05-20')
  `);

  await connection.query(`UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'`);

  await connection.query(`DELETE FROM Products WHERE ProductName = 'Eggs'`);

  const [q9] = await connection.query(`
    SELECT p.ProductName, SUM(s.QuantitySold) AS TotalSold
    FROM Products p
    JOIN Sales s ON p.ProductID = s.ProductID
    GROUP BY p.ProductName
  `);
  console.log('Q9:', q9);

  const [q10] = await connection.query(`
    SELECT * FROM Products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `);
  console.log('Q10:', q10);

  const [q11] = await connection.query(`
    SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'
  `);
  console.log('Q11:', q11);

  const [q12] = await connection.query(`
    SELECT * FROM Products
    WHERE ProductID NOT IN (SELECT ProductID FROM Sales)
  `);
  console.log('Q12:', q12);

  const [q13] = await connection.query(`
    SELECT s.SaleID, p.ProductName, s.SaleDate
    FROM Sales s
    JOIN Products p ON s.ProductID = p.ProductID
  `);
  console.log('Q13:', q13);

  await connection.query(`CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'password123'`);
  await connection.query(`GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost'`);

  await connection.query(`REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost'`);

  await connection.query(`GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost'`);

  await connection.end();
}

main();
