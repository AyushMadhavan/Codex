const { Builder, By, Key, until } = require('selenium-webdriver');
const { expect } = require('chai'); // Using Chai for assertions
const chrome = require('selenium-webdriver/chrome');

describe('TestAuthPage', function() {
    this.timeout(30000); // Increase timeout for async operations

    let driver;

    beforeEach(async function() {
        // Set up Chrome WebDriver
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(new chrome.Options())
            .build();
        this.baseUrl = 'http://localhost:3000/auth'; // Adjust if route differs
    });

    afterEach(async function() {
        await driver.quit();
    });

    it('should test initial render', async function() {
        await driver.get(this.baseUrl);

        // Wait for video to load
        const video = await driver.wait(until.elementLocated(By.tagName('video')), 10000);
        expect(await video.isDisplayed()).to.be.true;

        // Check Navbar logo
        const logo = await driver.findElement(By.xpath("//img[@alt='CodeX']"));
        expect(await logo.isDisplayed()).to.be.true;

        // Check Sign In button
        const signInButton = await driver.findElement(By.xpath("//button[text()='Sign In']"));
        expect(await signInButton.isDisplayed()).to.be.true;

        // Verify video is playing
        await driver.sleep(2000); // Wait for video to start
        const videoTime = await driver.executeScript('return arguments[0].currentTime;', video);
        expect(videoTime).to.be.greaterThan(0);
    });

    it('should test auth modal opens', async function() {
        await driver.get(this.baseUrl);

        // Click Sign In button
        const signInButton = await driver.wait(
            until.elementLocated(By.xpath("//button[text()='Sign In']")),
            10000
        );
        await signInButton.click();

        // Wait for AuthModal to appear
        const modalOverlay = await driver.wait(
            until.elementLocated(By.css('div.bg-black.bg-opacity-60')),
            10000
        );
        expect(await modalOverlay.isDisplayed()).to.be.true;

        // Check modal content (close button)
        const closeButton = await driver.findElement(By.className('text-white'));
        expect(await closeButton.isDisplayed()).to.be.true;
    });

    it('should test auth modal closes', async function() {
        await driver.get(this.baseUrl);

        // Open the modal
        const signInButton = await driver.wait(
            until.elementLocated(By.xpath("//button[text()='Sign In']")),
            10000
        );
        await signInButton.click();

        // Wait for modal to appear
        await driver.wait(
            until.elementLocated(By.css('div.bg-black.bg-opacity-60')),
            10000
        );

        // Click the close button
        const closeButton = await driver.findElement(
            By.xpath("//button[contains(@class, 'rounded-lg')]//*[local-name()='svg']")
        );
        await closeButton.click();

        // Verify modal disappears
        await driver.wait(
            until.elementIsNotVisible(
                driver.findElement(By.css('div.bg-black.bg-opacity-60'))
            ),
            10000
        );
        const modalElements = await driver.findElements(By.css('div.bg-black.bg-opacity-60'));
        expect(modalElements.length).to.equal(0);
    });

    it('should test auth modal closes with escape', async function() {
        await driver.get(this.baseUrl);

        // Open the modal
        const signInButton = await driver.wait(
            until.elementLocated(By.xpath("//button[text()='Sign In']")),
            10000
        );
        await signInButton.click();

        // Wait for modal to appear
        await driver.wait(
            until.elementLocated(By.css('div.bg-black.bg-opacity-60')),
            10000
        );

        // Press Escape key
        await driver.findElement(By.tagName('body')).sendKeys(Key.ESCAPE);

        // Verify modal disappears
        await driver.wait(
            until.elementIsNotVisible(
                driver.findElement(By.css('div.bg-black.bg-opacity-60'))
            ),
            10000
        );
        const modalElements = await driver.findElements(By.css('div.bg-black.bg-opacity-60'));
        expect(modalElements.length).to.equal(0);
    });

    it('should test unauthenticated state', async function() {
        await driver.get(this.baseUrl);

        // Wait for page content to load
        await driver.wait(until.elementLocated(By.tagName('video')), 10000);

        const pageSource = await driver.getPageSource();
        expect(pageSource).to.include('bg-gradient-to-b');

        const signInButton = await driver.findElement(By.xpath("//button[text()='Sign In']"));
        expect(await signInButton.isDisplayed()).to.be.true;
    });
});