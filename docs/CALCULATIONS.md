# Calculation Assumptions

Required instances = max(1, ceil(requestsPerSecond / (instanceCapacity × 0.70))). The daily pattern repeats 30 times.

On-demand IaaS sums hourly instance counts and multiplies by VM-hourly price and 30. Reserved IaaS charges peak reserved instances at 60% hourly price for 720 hours. PaaS ideal cost sums hourly required instances at ₹6 per hour. SaaS is users × ₹150; storage and transfer are separately added in default estimates. On-premise cost is peak servers × ₹240,000/36 plus peak servers × ₹3,000.

Elastic scale-up takes one hour. PaaS adds at most one instance per hour, IaaS can add multiple, and scale-down is immediate.
