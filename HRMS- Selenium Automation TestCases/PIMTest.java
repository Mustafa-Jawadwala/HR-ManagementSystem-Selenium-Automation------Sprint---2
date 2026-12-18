package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class PIMTest extends BaseTest {

    @BeforeMethod
    public void openPim() {
        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        driver.findElement(By.cssSelector("a[data-route='pim']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "PIM"));
    }

    @Test
    public void employeeListTest() {

        int rows = driver.findElements(By.cssSelector("#employee-rows tr")).size();

        Assert.assertEquals(rows, 8, "Expected 8 employees");

        System.out.println("Employee List Verified");
    }

    @Test
    public void searchEmployeeTest() {

        driver.findElement(By.id("employee-search")).sendKeys("Priya");

        int rows = driver.findElements(By.cssSelector("#employee-rows tr")).size();
        String name = driver.findElement(By.cssSelector("#employee-rows tr td:nth-child(2)")).getText();

        Assert.assertEquals(rows, 1, "Search should show only 1 employee");
        Assert.assertEquals(name, "Priya Sharma", "Search result is wrong");

        System.out.println("Search Employee Verified");
    }

    @Test
    public void addEmployeeTest() {

        driver.findElement(By.id("add-employee")).click();
        driver.findElement(By.id("first-name")).sendKeys("Grace");
        driver.findElement(By.id("last-name")).sendKeys("Hopper");
        driver.findElement(By.id("job-title")).sendKeys("Tester");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Grace Hopper added successfully"));

        int rows = driver.findElements(By.cssSelector("#employee-rows tr")).size();

        Assert.assertEquals(rows, 9, "New employee not added");

        System.out.println("Add Employee Verified");
    }

    @Test
    public void editEmployeeTest() {

        driver.findElement(By.cssSelector("button[data-action='edit'][data-id='PD-1005']")).click();
        driver.findElement(By.id("job-title")).clear();
        driver.findElement(By.id("job-title")).sendKeys("Marketing Manager");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Emily Davis updated successfully"));

        System.out.println("Edit Employee Verified");
    }

    @Test
    public void deleteEmployeeTest() {

        driver.findElement(By.cssSelector("button[data-action='delete'][data-id='PD-1008']")).click();
        wait.until(ExpectedConditions.alertIsPresent()).accept();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Robert Johnson deleted"));

        int rows = driver.findElements(By.cssSelector("#employee-rows tr")).size();

        Assert.assertEquals(rows, 7, "Employee was not deleted");

        System.out.println("Delete Employee Verified");
    }
}