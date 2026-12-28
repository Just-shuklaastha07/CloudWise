function recommend(workload) {
  let serviceModel;
  let serviceReasons;
  if (workload.needsOSControl) {
    serviceModel = 'IaaS';
    serviceReasons = ['OS-level control was selected, which is best represented by IaaS.', 'The workload needs infrastructure configuration and operating-system flexibility.'];
  } else if (workload.readyMadeSoftwareSuitable) {
    serviceModel = 'SaaS';
    serviceReasons = ['Ready-made software can satisfy the workload.', 'A SaaS subscription avoids application infrastructure management.'];
  } else {
    serviceModel = 'PaaS';
    serviceReasons = ['No OS-level control is required.', 'Ready-made software is not marked as suitable, so PaaS is preferred for custom application hosting.'];
  }

  let deploymentModel;
  let deploymentReasons;
  if (workload.dataMustStayOnCampus && workload.needsOSControl) {
    deploymentModel = 'Private cloud';
    deploymentReasons = ['Campus-only data restrictions apply.', 'OS-level control is required, making a private cloud the defined choice.'];
  } else if (workload.dataMustStayOnCampus) {
    deploymentModel = 'Hybrid cloud';
    deploymentReasons = ['Campus-only data restrictions apply.', 'Without OS-level control, the defined rule is to keep campus data on campus while using hybrid deployment for other tiers.'];
  } else if (workload.sharedInstitutionalWorkload) {
    deploymentModel = 'Community cloud';
    deploymentReasons = ['The workload is shared among institutions with common requirements.', 'The campus data restriction does not apply.'];
  } else {
    deploymentModel = 'Public cloud';
    deploymentReasons = ['There is no campus-only data restriction.', 'The workload is not identified as a shared institutional community workload.'];
  }

  return {
    primaryServiceModel: serviceModel,
    primaryDeploymentModel: deploymentModel,
    serviceReasons,
    deploymentReasons,
  };
}

module.exports = { recommend };
