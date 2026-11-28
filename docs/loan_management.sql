-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 28, 2026 at 10:02 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `loan_management`
--

-- --------------------------------------------------------

--
-- Table structure for table `loan`
--

CREATE TABLE `loan` (
  `LoanID` int(11) NOT NULL,
  `PrincipalAmount` decimal(12,2) NOT NULL,
  `InterestRate` decimal(5,2) NOT NULL,
  `TermMonths` int(11) NOT NULL,
  `Status` varchar(20) NOT NULL DEFAULT 'Pending',
  `DateApplied` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `DateApproved` datetime DEFAULT NULL,
  `BorrowerID` int(11) NOT NULL,
  `LoanTypeID` int(11) NOT NULL,
  `ApprovedBy` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `loan`
--

INSERT INTO `loan` (`LoanID`, `PrincipalAmount`, `InterestRate`, `TermMonths`, `Status`, `DateApplied`, `DateApproved`, `BorrowerID`, `LoanTypeID`, `ApprovedBy`) VALUES
(1, 12000.00, 13.00, 12, 'Approved', '2026-11-28 15:12:16.182021', '2026-11-28 15:12:17', 2, 3, 1);

-- --------------------------------------------------------

--
-- Table structure for table `loantype`
--

CREATE TABLE `loantype` (
  `LoanTypeID` int(11) NOT NULL,
  `TypeName` varchar(50) NOT NULL,
  `InterestRate` decimal(5,2) NOT NULL,
  `MaxTermMonths` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `loantype`
--

INSERT INTO `loantype` (`LoanTypeID`, `TypeName`, `InterestRate`, `MaxTermMonths`) VALUES
(3, 'Personal Loan', 13.00, 36),
(6, 'School Loan', 12.50, 36);

-- --------------------------------------------------------

--
-- Table structure for table `notification`
--

CREATE TABLE `notification` (
  `NotificationID` int(11) NOT NULL,
  `Message` varchar(255) NOT NULL,
  `Type` varchar(30) NOT NULL,
  `DateSent` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `UserID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notification`
--

INSERT INTO `notification` (`NotificationID`, `Message`, `Type`, `DateSent`, `UserID`) VALUES
(1, 'Verification email sent.', 'Email', '2026-11-27 18:17:04.027151', 2),
(3, 'Your loan request #1 for 12000.00 was approved. A repayment schedule of 12 monthly installments has been created.', 'Email', '2026-11-28 15:12:17.327484', 2),
(4, 'A payment of 1130.00 was received for the installment due 2026-12-28.', 'Email', '2026-11-28 15:12:17.892058', 2),
(5, 'A payment of 565.00 was received for the installment due 2027-01-28.', 'Email', '2026-11-28 15:12:18.181039', 2);

-- --------------------------------------------------------

--
-- Table structure for table `payment`
--

CREATE TABLE `payment` (
  `PaymentID` int(11) NOT NULL,
  `AmountPaid` decimal(12,2) NOT NULL,
  `PaymentDate` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `PaymentMethod` varchar(30) NOT NULL,
  `ScheduleID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payment`
--

INSERT INTO `payment` (`PaymentID`, `AmountPaid`, `PaymentDate`, `PaymentMethod`, `ScheduleID`) VALUES
(1, 1130.00, '2026-11-28 15:12:17.854194', 'Cash', 1),
(2, 565.00, '2026-11-28 15:12:18.118247', 'GCash', 2);

-- --------------------------------------------------------

--
-- Table structure for table `repaymentschedule`
--

CREATE TABLE `repaymentschedule` (
  `ScheduleID` int(11) NOT NULL,
  `DueDate` date NOT NULL,
  `AmountDue` decimal(12,2) NOT NULL,
  `Status` varchar(20) NOT NULL DEFAULT 'Unpaid',
  `LoanID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `repaymentschedule`
--

INSERT INTO `repaymentschedule` (`ScheduleID`, `DueDate`, `AmountDue`, `Status`, `LoanID`) VALUES
(1, '2026-12-28', 1130.00, 'Paid', 1),
(2, '2027-01-28', 1130.00, 'Partial', 1),
(3, '2027-02-28', 1130.00, 'Unpaid', 1),
(4, '2027-03-28', 1130.00, 'Unpaid', 1),
(5, '2027-04-28', 1130.00, 'Unpaid', 1),
(6, '2027-05-28', 1130.00, 'Unpaid', 1),
(7, '2027-06-28', 1130.00, 'Unpaid', 1),
(8, '2027-07-28', 1130.00, 'Unpaid', 1),
(9, '2027-08-28', 1130.00, 'Unpaid', 1),
(10, '2027-09-28', 1130.00, 'Unpaid', 1),
(11, '2027-10-28', 1130.00, 'Unpaid', 1),
(12, '2027-11-28', 1130.00, 'Unpaid', 1);

-- --------------------------------------------------------

--
-- Table structure for table `role`
--

CREATE TABLE `role` (
  `RoleID` int(11) NOT NULL,
  `RoleName` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `role`
--

INSERT INTO `role` (`RoleID`, `RoleName`) VALUES
(1, 'Borrower'),
(2, 'Loan Officer');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `UserID` int(11) NOT NULL,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `IsEmailVerified` tinyint(4) NOT NULL DEFAULT 0,
  `DateRegistered` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `RoleID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`UserID`, `FirstName`, `LastName`, `Email`, `PasswordHash`, `IsEmailVerified`, `DateRegistered`, `RoleID`) VALUES
(1, 'Default', 'Officer', 'officer@example.com', '$2b$10$2HTULoDZ81OhoYqHwwAYW.QXwObfUfdcy8..d3BwZ9eT8ofv/G6je', 1, '2026-11-27 17:43:09.870007', 2),
(2, 'Juanito', 'Dela Cruz', 'juan@example.com', '$2b$10$kUA6IjTdKzVIiRGLPZgrHO9U8nv/krBdJb/Jv5ZZ/WBy4qjcALx9y', 1, '2026-11-27 18:17:04.001661', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `loan`
--
ALTER TABLE `loan`
  ADD PRIMARY KEY (`LoanID`),
  ADD KEY `FK_815a1001cb7634ff174e07e1555` (`BorrowerID`),
  ADD KEY `FK_55e05ae9a24351582b86dd4e80a` (`LoanTypeID`),
  ADD KEY `FK_6f1fdbd1af553205d52a1da7288` (`ApprovedBy`);

--
-- Indexes for table `loantype`
--
ALTER TABLE `loantype`
  ADD PRIMARY KEY (`LoanTypeID`),
  ADD UNIQUE KEY `IDX_d38e2a94af78c4bf0250d47a5c` (`TypeName`);

--
-- Indexes for table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`NotificationID`),
  ADD KEY `FK_a40d21f25165a4b79b2db230443` (`UserID`);

--
-- Indexes for table `payment`
--
ALTER TABLE `payment`
  ADD PRIMARY KEY (`PaymentID`),
  ADD KEY `FK_b0a201ce7d66779e91a55db7711` (`ScheduleID`);

--
-- Indexes for table `repaymentschedule`
--
ALTER TABLE `repaymentschedule`
  ADD PRIMARY KEY (`ScheduleID`),
  ADD KEY `FK_d15c26920f9a6a11f8cc69e54f3` (`LoanID`);

--
-- Indexes for table `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`RoleID`),
  ADD UNIQUE KEY `IDX_bc14e0fc8461a5ebcfd0456ec5` (`RoleName`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`UserID`),
  ADD UNIQUE KEY `IDX_b7eee57d84fb7ed872e660197f` (`Email`),
  ADD KEY `FK_95e081a8e64b9d31a7d807149a6` (`RoleID`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `loan`
--
ALTER TABLE `loan`
  MODIFY `LoanID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `loantype`
--
ALTER TABLE `loantype`
  MODIFY `LoanTypeID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `notification`
--
ALTER TABLE `notification`
  MODIFY `NotificationID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `payment`
--
ALTER TABLE `payment`
  MODIFY `PaymentID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `repaymentschedule`
--
ALTER TABLE `repaymentschedule`
  MODIFY `ScheduleID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `role`
--
ALTER TABLE `role`
  MODIFY `RoleID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `UserID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `loan`
--
ALTER TABLE `loan`
  ADD CONSTRAINT `FK_55e05ae9a24351582b86dd4e80a` FOREIGN KEY (`LoanTypeID`) REFERENCES `loantype` (`LoanTypeID`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_6f1fdbd1af553205d52a1da7288` FOREIGN KEY (`ApprovedBy`) REFERENCES `user` (`UserID`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_815a1001cb7634ff174e07e1555` FOREIGN KEY (`BorrowerID`) REFERENCES `user` (`UserID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Constraints for table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `FK_a40d21f25165a4b79b2db230443` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Constraints for table `payment`
--
ALTER TABLE `payment`
  ADD CONSTRAINT `FK_b0a201ce7d66779e91a55db7711` FOREIGN KEY (`ScheduleID`) REFERENCES `repaymentschedule` (`ScheduleID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Constraints for table `repaymentschedule`
--
ALTER TABLE `repaymentschedule`
  ADD CONSTRAINT `FK_d15c26920f9a6a11f8cc69e54f3` FOREIGN KEY (`LoanID`) REFERENCES `loan` (`LoanID`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Constraints for table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `FK_95e081a8e64b9d31a7d807149a6` FOREIGN KEY (`RoleID`) REFERENCES `role` (`RoleID`) ON DELETE NO ACTION ON UPDATE NO ACTION;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
