const express = require('express')
const fs = require('fs')
const path = require('path')

const app = express()
app.use(express.json())

// ─────────────────────────────────────────
// FILE PATHS
// ─────────────────────────────────────────
const driversFile = path.join(__dirname, 'data', 'drivers.json')
const passengersFile = path.join(__dirname, 'data', 'passengers.json')
const ridesFile = path.join(__dirname, 'data', 'rides.json')

// ─────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────
const readFile = (filePath) => JSON.parse(fs.readFileSync(filePath, 'utf-8'))
const writeFile = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')

// ─────────────────────────────────────────
// MIDDLEWARE - Logger
// ─────────────────────────────────────────
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
    next()
})

// ─────────────────────────────────────────
// HOME ROUTE
// ─────────────────────────────────────────
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to the Ride Hailing API',
        endpoints: {
            drivers: '/drivers',
            passengers: '/passengers',
            rides: '/rides'
        }
    })
})

// ═════════════════════════════════════════
// DRIVERS
// ═════════════════════════════════════════

// GET all drivers
app.get('/drivers', (req, res) => {
    const drivers = readFile(driversFile)
    res.status(200).json({
        success: true,
        count: drivers.length,
        data: drivers
    })
})

// GET available drivers only
app.get('/drivers/available', (req, res) => {
    const drivers = readFile(driversFile)
    const available = drivers.filter(d => d.available === true)

    res.status(200).json({
        success: true,
        count: available.length,
        data: available
    })
})

// GET single driver by id
app.get('/drivers/:id', (req, res) => {
    const drivers = readFile(driversFile)
    const driver = drivers.find(d => d.id === parseInt(req.params.id))

    if (!driver) {
        return res.status(404).json({ success: false, message: 'Driver not found' })
    }

    res.status(200).json({ success: true, data: driver })
})

// POST register a new driver
app.post('/drivers/register', (req, res) => {
    const drivers = readFile(driversFile)
    const { name, email, password, phone, vehicle, plateNumber } = req.body

    if (!name || !email || !password || !vehicle || !plateNumber) {
        return res.status(400).json({ success: false, message: 'Name, email, password, vehicle and plateNumber are required' })
    }

    const existing = drivers.find(d => d.email === email)
    if (existing) {
        return res.status(400).json({ success: false, message: 'Driver with this email already exists' })
    }

    const newDriver = {
        id: drivers.length + 1,
        name,
        email,
        password,
        phone: phone || '',
        vehicle,
        plateNumber,
        rating: 0,
        available: true
    }

    drivers.push(newDriver)
    writeFile(driversFile, drivers)

    res.status(201).json({ success: true, message: 'Driver registered successfully', data: newDriver })
})

// POST driver login
app.post('/drivers/login', (req, res) => {
    const drivers = readFile(driversFile)
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const driver = drivers.find(d => d.email === email && d.password === password)

    if (!driver) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    res.status(200).json({ success: true, message: 'Login successful', data: driver })
})

// PUT update driver availability
app.put('/drivers/:id', (req, res) => {
    const drivers = readFile(driversFile)
    const index = drivers.findIndex(d => d.id === parseInt(req.params.id))

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Driver not found' })
    }

    drivers[index] = { ...drivers[index], ...req.body }
    writeFile(driversFile, drivers)

    res.status(200).json({ success: true, data: drivers[index] })
})

// DELETE a driver
app.delete('/drivers/:id', (req, res) => {
    const drivers = readFile(driversFile)
    const index = drivers.findIndex(d => d.id === parseInt(req.params.id))

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Driver not found' })
    }

    const deleted = drivers.splice(index, 1)
    writeFile(driversFile, drivers)

    res.status(200).json({ success: true, message: 'Driver deleted', data: deleted[0] })
})

// ═════════════════════════════════════════
// PASSENGERS
// ═════════════════════════════════════════

// GET all passengers
app.get('/passengers', (req, res) => {
    const passengers = readFile(passengersFile)
    res.status(200).json({ success: true, count: passengers.length, data: passengers })
})

// POST register a new passenger
app.post('/passengers/register', (req, res) => {
    const passengers = readFile(passengersFile)
    const { name, email, password, phone } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Name, email and password are required' })
    }

    const existing = passengers.find(p => p.email === email)
    if (existing) {
        return res.status(400).json({ success: false, message: 'Passenger with this email already exists' })
    }

    const newPassenger = {
        id: passengers.length + 1,
        name,
        email,
        password,
        phone: phone || ''
    }

    passengers.push(newPassenger)
    writeFile(passengersFile, passengers)

    res.status(201).json({ success: true, message: 'Passenger registered successfully', data: newPassenger })
})

// POST passenger login
app.post('/passengers/login', (req, res) => {
    const passengers = readFile(passengersFile)
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const passenger = passengers.find(p => p.email === email && p.password === password)

    if (!passenger) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    res.status(200).json({ success: true, message: 'Login successful', data: passenger })
})

// ═════════════════════════════════════════
// RIDES
// ═════════════════════════════════════════

// GET all rides
app.get('/rides', (req, res) => {
    const rides = readFile(ridesFile)
    res.status(200).json({ success: true, count: rides.length, data: rides })
})

// POST book a ride
app.post('/rides', (req, res) => {
    const rides = readFile(ridesFile)
    const drivers = readFile(driversFile)
    const { passengerId, driverId, pickupLocation, dropoffLocation, distance } = req.body

    if (!passengerId || !driverId || !pickupLocation || !dropoffLocation || !distance) {
        return res.status(400).json({ success: false, message: 'passengerId, driverId, pickupLocation, dropoffLocation and distance are required' })
    }

    const driver = drivers.find(d => d.id === parseInt(driverId))
    if (!driver) {
        return res.status(404).json({ success: false, message: 'Driver not found' })
    }

    if (!driver.available) {
        return res.status(400).json({ success: false, message: 'Driver is not available' })
    }

    // Calculate fare - 500 naira per km
    const fare = distance * 500

    // Mark driver as unavailable
    driver.available = false
    writeFile(driversFile, drivers)

    const newRide = {
        id: rides.length + 1,
        passengerId,
        driverId,
        driverName: driver.name,
        vehicle: driver.vehicle,
        plateNumber: driver.plateNumber,
        pickupLocation,
        dropoffLocation,
        distance,
        fare,
        status: 'ongoing',
        bookedAt: new Date().toISOString()
    }

    rides.push(newRide)
    writeFile(ridesFile, rides)

    res.status(201).json({ success: true, data: newRide })
})

// GET single ride
app.get('/rides/:id', (req, res) => {
    const rides = readFile(ridesFile)
    const ride = rides.find(r => r.id === parseInt(req.params.id))

    if (!ride) {
        return res.status(404).json({ success: false, message: 'Ride not found' })
    }

    res.status(200).json({ success: true, data: ride })
})

// PUT complete a ride
app.put('/rides/:id', (req, res) => {
    const rides = readFile(ridesFile)
    const drivers = readFile(driversFile)
    const index = rides.findIndex(r => r.id === parseInt(req.params.id))

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Ride not found' })
    }

    rides[index].status = 'completed'
    writeFile(ridesFile, rides)

    // Mark driver as available again
    const driver = drivers.find(d => d.id === rides[index].driverId)
    if (driver) {
        driver.available = true
        writeFile(driversFile, drivers)
    }

    res.status(200).json({ success: true, message: 'Ride completed', data: rides[index] })
})

// DELETE cancel a ride
app.delete('/rides/:id', (req, res) => {
    const rides = readFile(ridesFile)
    const drivers = readFile(driversFile)
    const index = rides.findIndex(r => r.id === parseInt(req.params.id))

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Ride not found' })
    }

    const cancelled = rides.splice(index, 1)[0]

    // Mark driver as available again
    const driver = drivers.find(d => d.id === cancelled.driverId)
    if (driver) {
        driver.available = true
        writeFile(driversFile, drivers)
    }

    writeFile(ridesFile, rides)

    res.status(200).json({ success: true, message: 'Ride cancelled', data: cancelled })
})

// ─────────────────────────────────────────
// 404 HANDLER
// ─────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' })
})

// ─────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────
const port = 3000
app.listen(port, () => {
    console.log(`Ride Hailing API running on http://localhost:${port}`)
})
