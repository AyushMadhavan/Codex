const { Builder, By, Key, until } = require('selenium-webdriver');
const { expect } = require('chai');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver'); // Ensure chromedriver is installed

describe('TestAuthPage', function () {
    this.timeout(30000); // Set timeout for the entire suite

    let driver; // Declare driver at the suite level

    beforeEach(async function () {
        // Log the chromedriver path for debugging
        console.log('ChromeDriver path:', chromedriver.path);

        // Create the Chrome service and driver
        const service = new chrome.ServiceBuilder(chromedriver.path).build();
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeService(service)
            .setChromeOptions(new chrome.Options().headless()) // Toggle headless as needed
            .build();

        // Set base URL on the test context
        this.baseUrl = 'http://localhost:3000/auth';
        console.log('Driver initialized successfully');
    });

    afterEach(async function () {
        if (driver) {
            await driver.quit();
            console.log('Driver quit successfully');
        }
    });

    it('should test initial render', async function () {
        await driver.get(this.baseUrl);

        // Wait for and verify video element
        const video = await driver.wait(until.elementLocated(By.tagName('video')), 10000);
        expect(await video.isDisplayed(), 'Video should be displayed').to.be.true;

        // Verify logo
        const logo = await driver.findElement(By.css('img[alt="CodeX"]')); // Prefer CSS over XPath
        expect(await logo.isDisplayed(), 'Logo should be displayed').to.be.true;

        // Verify sign-in button
        const signInButton = await driver.findElement(By.css('button')); // Adjust selector if multiple buttons exist
        expect(await signInButton.getText()).to.equal('Sign In');
        expect(await signInButton.isDisplayed(), 'Sign In button should be displayed').to.be.true;

        // Wait for video to play instead of hardcoded sleep
        await driver.wait(async () => {
            const time = await driver.executeScript('return arguments[0].currentTime;', video);
            return time > 0;
        }, 5000, 'Video did not start playing within 5 seconds');
        const videoTime = await driver.executeScript('return arguments[0].currentTime;', video);
        expect(videoTime, 'Video currentTime should be greater than 0').to.be.greaterThan(0);
    });

    it('should test auth modal opens', async function () {
        await driver.get(this.baseUrl);

        // Wait for and click sign-in button
        const signInButton = await driver.wait(until.elementLocated(By.css('button')), 10000);
        expect(await signInButton.getText()).to.equal('Sign In');
        await signInButton.click();

        // Verify modal overlay
        const modalOverlay = await driver.wait(
            until.elementLocated(By.css('div.bg-black.bg-opacity-60')),
            10000
        );
        expect(await modalOverlay.isDisplayed(), 'Modal overlay should be displayed').to.be.true;

        // Verify close button
        const closeButton = await driver.findElement(By.css('.text-white')); // Ensure specificity
        expect(await closeButton.isDisplayed(), 'Close button should be displayed').to.be.true;
    });
});